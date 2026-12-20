import { describe, expect, it } from "vitest";
import { createMemoryDatabase } from "../../src/databases";
import {
  ArtifactKind,
  ConnectorCapability,
  ArtifactVerdict,
  DeletionStatus,
  ObservationOutcome,
  Role,
  SystemKind,
} from "../../src/enums";
import { createMemoryRepositories, createMemoryUnitOfWork } from "../../src/repositories";
import { requestDeletionCommand } from "../../src/services/deletions";
import { detectResurrectionsCommand, listResurrectionEventsQuery } from "../../src/services/resurrection";
import { getVerificationRunQuery, runVerificationCommand } from "../../src/services/verification";
import type { TenantContext } from "../../src/types";

const ids = {
  organization: "30000000-0000-4000-8000-000000000001",
  project: "30000000-0000-4000-8000-000000000002",
  source: "30000000-0000-4000-8000-000000000003",
  connector: "30000000-0000-4000-8000-000000000004",
  artifact: "30000000-0000-4000-8000-000000000005",
};
const context: TenantContext = {
  organizationId: ids.organization,
  actorId: "synthetic-user-03",
  role: Role.Operator,
  requestId: "synthetic-request-03",
};
const clock = { now: () => new Date("2026-02-02T12:00:00.000Z") };

async function setup() {
  const database = createMemoryDatabase();
  const repositories = createMemoryRepositories(database);
  const unitOfWork = createMemoryUnitOfWork(database);
  await repositories.projects.insert({
    id: ids.project,
    organizationId: ids.organization,
    name: "Synthetic project",
    description: "Fixture",
    createdAt: clock.now().toISOString(),
  });
  await repositories.sources.insert({
    id: ids.source,
    organizationId: ids.organization,
    projectId: ids.project,
    connectorId: ids.connector,
    name: "Synthetic source",
    externalRef: "fixture/source-03",
    fingerprintDigest: "a".repeat(64),
    legalHold: false,
    deletedAt: null,
    createdAt: clock.now().toISOString(),
  });
  await repositories.connectors.insert({
    id: ids.connector,
    organizationId: ids.organization,
    projectId: ids.project,
    name: "Synthetic vector index",
    systemKind: SystemKind.VectorIndex,
    endpointRef: "fixture/vector-03",
    capabilities: [ConnectorCapability.Verify],
    createdAt: clock.now().toISOString(),
  });
  await repositories.artifacts.insert({
    id: ids.artifact,
    organizationId: ids.organization,
    projectId: ids.project,
    sourceId: ids.source,
    parentArtifactIds: [ids.source],
    connectorId: ids.connector,
    kind: ArtifactKind.Embedding,
    locator: "fixture/embedding-03",
    createdAt: clock.now().toISOString(),
  });
  const generated = sequence(
    "30000000-0000-4000-8000-000000000010",
    "30000000-0000-4000-8000-000000000011",
    "30000000-0000-4000-8000-000000000012",
  );
  const deletion = await requestDeletionCommand(context, {
    sourceId: ids.source,
    reason: "Synthetic test request",
    idempotencyKey: "fixture-key-03",
  }, { unitOfWork, ids: generated, clock });
  return { database, repositories, unitOfWork, deletion: deletion.deletion };
}

function sequence(...values: string[]) {
  let index = 0;
  return { next: () => values[index++] ?? "30000000-0000-4000-8000-000000000099" };
}

describe("verification and resurrection workflows", () => {
  it("verifies only when the source and every known derived path report absent", async () => {
    const state = await setup();
    let sourceProbed = false;
    const run = await runVerificationCommand(context, { deletionId: state.deletion.id }, {
      unitOfWork: state.unitOfWork,
      ids: sequence("30000000-0000-4000-8000-000000000020", "30000000-0000-4000-8000-000000000021"),
      clock,
      sourceProbe: { observe: async () => { sourceProbed = true; return ObservationOutcome.Absent; } },
      connectorProbe: { observe: async () => ObservationOutcome.Absent },
    });
    expect(sourceProbed).toBe(true);
    expect(run.status).toBe(DeletionStatus.Verified);
    expect(run.checks.map(({ verdict }) => verdict)).toEqual([ArtifactVerdict.Gone, ArtifactVerdict.Gone]);
    expect(state.database.deletions.get(state.deletion.id)?.status).toBe(DeletionStatus.Verified);
    expect(state.database.verificationRuns.size).toBe(1);
  });

  it("keeps lingering results failed and provider exceptions inconclusive", async () => {
    const state = await setup();
    const run = await runVerificationCommand(context, { deletionId: state.deletion.id }, {
      unitOfWork: state.unitOfWork,
      ids: sequence("30000000-0000-4000-8000-000000000030", "30000000-0000-4000-8000-000000000031"),
      clock,
      sourceProbe: { observe: async () => { throw new Error("Synthetic provider failure"); } },
      connectorProbe: { observe: async () => ObservationOutcome.Present },
    });
    expect(run.status).toBe(DeletionStatus.Failed);
    expect(run.checks.map(({ verdict }) => verdict)).toEqual([
      ArtifactVerdict.Unverified,
      ArtifactVerdict.Lingering,
    ]);
    const loaded = await getVerificationRunQuery(context, { id: run.id }, state.repositories);
    expect(loaded.id).toBe(run.id);
  });

  it("records only matching tombstone digests and exposes tenant-scoped events", async () => {
    const state = await setup();
    const events = await detectResurrectionsCommand(context, {
      projectId: ids.project,
      fingerprintDigests: ["a".repeat(64), "b".repeat(64)],
    }, {
      unitOfWork: state.unitOfWork,
      ids: sequence("30000000-0000-4000-8000-000000000040", "30000000-0000-4000-8000-000000000041"),
      clock,
    });
    expect(events).toHaveLength(1);
    expect(events[0]?.sourceId).toBe(ids.source);
    expect(state.database.auditEvents.size).toBe(2);
    const page = await listResurrectionEventsQuery(context, {
      projectId: ids.project,
    }, state.repositories);
    expect(page.items.map(({ id }) => id)).toEqual([events[0]?.id]);
    await expect(listResurrectionEventsQuery({ ...context, organizationId:
      "40000000-0000-4000-8000-000000000001" }, { projectId: ids.project }, state.repositories))
      .rejects.toMatchObject({ code: "not_found" });
  });
});
