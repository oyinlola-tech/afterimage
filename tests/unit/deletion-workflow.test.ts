import { describe, expect, it } from "vitest";
import { createMemoryDatabase } from "../../src/databases";
import { ConnectorCapability, DeletionStatus, Role, SystemKind, ArtifactKind } from "../../src/enums";
import { createMemoryRepositories, createMemoryUnitOfWork } from "../../src/repositories";
import { requestDeletionCommand } from "../../src/services/deletions";
import { getSourceLineageQuery, recordArtifactCommand } from "../../src/services/lineage";
import { registerSourceCommand } from "../../src/services/sources";
import type { TenantContext } from "../../src/types";

const ids = {
  organization: "10000000-0000-4000-8000-000000000001",
  otherOrganization: "20000000-0000-4000-8000-000000000001",
  project: "10000000-0000-4000-8000-000000000002",
  source: "10000000-0000-4000-8000-000000000003",
  connector: "10000000-0000-4000-8000-000000000004",
  child: "10000000-0000-4000-8000-000000000005",
  embedding: "10000000-0000-4000-8000-000000000006",
  deletion: "10000000-0000-4000-8000-000000000007",
  tombstone: "10000000-0000-4000-8000-000000000008",
  audit: "10000000-0000-4000-8000-000000000009",
};

const context: TenantContext = {
  organizationId: ids.organization,
  actorId: "user-synthetic-01",
  role: Role.Operator,
  requestId: "request-synthetic-01",
};
const clock = { now: () => new Date("2026-01-01T00:00:00.000Z") };

function fixture() {
  const database = createMemoryDatabase();
  const repositories = createMemoryRepositories(database);
  const unitOfWork = createMemoryUnitOfWork(database);
  const source = {
    id: ids.source,
    organizationId: ids.organization,
    projectId: ids.project,
    connectorId: ids.connector,
    name: "Synthetic employee record",
    externalRef: "synthetic-record-01",
    fingerprintDigest: "a".repeat(64),
    legalHold: false,
    deletedAt: null,
    createdAt: clock.now().toISOString(),
  };
  const connector = {
    id: ids.connector,
    organizationId: ids.organization,
    projectId: ids.project,
    name: "Synthetic object store",
    systemKind: SystemKind.ObjectStore,
    endpointRef: "demo-object-store",
    capabilities: [ConnectorCapability.Delete, ConnectorCapability.Verify],
    createdAt: clock.now().toISOString(),
  };
  const project = {
    id: ids.project,
    organizationId: ids.organization,
    name: "Synthetic RAG project",
    description: "Fixture only",
    createdAt: clock.now().toISOString(),
  };
  return { database, repositories, unitOfWork, source, connector, project };
}

async function seedLineage(state: ReturnType<typeof fixture>) {
  await state.repositories.projects.insert(state.project);
  await state.repositories.sources.insert(state.source);
  await state.repositories.connectors.insert(state.connector);
  await state.repositories.artifacts.insert({
    id: ids.child,
    organizationId: ids.organization,
    projectId: ids.project,
    sourceId: ids.source,
    parentArtifactIds: [ids.source],
    connectorId: ids.connector,
    kind: ArtifactKind.Chunk,
    locator: "synthetic/chunk-01",
    createdAt: clock.now().toISOString(),
  });
  await state.repositories.artifacts.insert({
    id: ids.embedding,
    organizationId: ids.organization,
    projectId: ids.project,
    sourceId: ids.source,
    parentArtifactIds: [ids.child],
    connectorId: ids.connector,
    kind: ArtifactKind.Embedding,
    locator: "synthetic/vector-01",
    createdAt: clock.now().toISOString(),
  });
}

describe("tenant scoped lineage and deletion request", () => {
  it("records and reads only artifacts in the selected organization", async () => {
    const state = fixture();
    await seedLineage(state);
    const result = await getSourceLineageQuery(context, ids.source, state.repositories);
    expect(result.artifacts.map(({ id }) => id)).toEqual([ids.child, ids.embedding]);
    await expect(getSourceLineageQuery(
      { ...context, organizationId: ids.otherOrganization },
      ids.source,
      state.repositories,
    )).rejects.toMatchObject({ code: "not_found" });
  });

  it("registers a source with a digest and a tenant-scoped audit event", async () => {
    const state = fixture();
    await state.repositories.projects.insert(state.project);
    await state.repositories.connectors.insert(state.connector);
    const registered = await registerSourceCommand(context, {
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Synthetic employee record",
      externalRef: "synthetic-record-01",
      fingerprintDigest: "a".repeat(64),
    }, {
      unitOfWork: state.unitOfWork,
      ids: sequence(ids.source, ids.audit),
      clock,
    });
    expect(registered.fingerprintDigest).toBe("a".repeat(64));
    expect(state.database.sources.size).toBe(1);
    expect([...state.database.auditEvents.values()][0]?.action).toBe("source.registered");
  });

  it("rejects a duplicate source reference within a connector", async () => {
    const state = fixture();
    await state.repositories.projects.insert(state.project);
    await state.repositories.connectors.insert(state.connector);
    await state.repositories.sources.insert(state.source);
    await expect(registerSourceCommand(context, {
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Duplicate synthetic record",
      externalRef: state.source.externalRef,
      fingerprintDigest: "b".repeat(64),
    }, {
      unitOfWork: state.unitOfWork,
      ids: sequence(ids.source, ids.audit),
      clock,
    })).rejects.toMatchObject({ code: "conflict" });
    expect(state.database.sources.size).toBe(1);
  });

  it("records a child artifact only when its source, project and connector share tenant scope", async () => {
    const state = fixture();
    await seedLineage(state);
    const generated = sequence("10000000-0000-4000-8000-000000000010", "10000000-0000-4000-8000-000000000011");
    const artifact = await recordArtifactCommand(context, {
      projectId: ids.project,
      sourceId: ids.source,
      parentArtifactIds: [ids.child],
      connectorId: ids.connector,
      kind: ArtifactKind.Summary,
      locator: "synthetic/summary-01",
    }, { unitOfWork: state.unitOfWork, ids: generated, clock });
    expect(artifact.parentArtifactIds).toEqual([ids.child]);
    expect((await getSourceLineageQuery(context, ids.source, state.repositories)).artifacts)
      .toHaveLength(3);
  });

  it("records scope, request, tombstone and audit without claiming provider work", async () => {
    const state = fixture();
    await seedLineage(state);
    const generated = sequence(ids.deletion, ids.tombstone, ids.audit);
    const deletion = await requestDeletionCommand(context, {
      sourceId: ids.source,
      reason: "Synthetic erasure request",
      idempotencyKey: "request-key-01",
    }, { unitOfWork: state.unitOfWork, ids: generated, clock });
    expect(deletion.deletion.status).toBe(DeletionStatus.Requested);
    expect(deletion.deletion.artifactIds).toEqual([ids.source, ids.child, ids.embedding]);
    expect(deletion.deletion.checks).toEqual([]);
    expect(deletion.deletion.completedAt).toBeNull();
    expect(state.database.tombstones.size).toBe(1);
    expect(state.database.auditEvents.size).toBe(1);
  });

  it("returns an idempotent replay and rejects reuse for a different request", async () => {
    const state = fixture();
    await seedLineage(state);
    const generated = sequence(ids.deletion, ids.tombstone, ids.audit);
    const input = { sourceId: ids.source, reason: "Synthetic request", idempotencyKey: "key-02" };
    const dependencies = { unitOfWork: state.unitOfWork, ids: generated, clock };
    const first = await requestDeletionCommand(context, input, dependencies);
    const replay = await requestDeletionCommand(context, input, dependencies);
    expect(replay.deletion.id).toBe(first.deletion.id);
    expect(first.replayed).toBe(false);
    expect(replay.replayed).toBe(true);
    await expect(requestDeletionCommand(context, { ...input, sourceId: ids.child }, dependencies))
      .rejects.toMatchObject({ code: "conflict" });
    expect(state.database.deletions.size).toBe(1);
  });

  it("does not create any records when a source is under legal hold", async () => {
    const state = fixture();
    await seedLineage(state);
    await state.repositories.sources.update({ ...state.source, legalHold: true });
    await expect(requestDeletionCommand(context, {
      sourceId: ids.source,
      reason: "Synthetic request",
      idempotencyKey: "key-03",
    }, { unitOfWork: state.unitOfWork, ids: { next: () => ids.deletion }, clock }))
      .rejects.toMatchObject({ code: "legal_hold" });
    expect(state.database.deletions.size).toBe(0);
    expect(state.database.tombstones.size).toBe(0);
  });

  it("rolls back a partially written request when tombstone persistence fails", async () => {
    const state = fixture();
    await seedLineage(state);
    await state.repositories.tombstones.insert({
      id: ids.tombstone,
      organizationId: ids.organization,
      projectId: ids.project,
      sourceId: ids.embedding,
      deletionId: ids.deletion,
      fingerprintDigest: "b".repeat(64),
      createdAt: clock.now().toISOString(),
    });
    const generated = sequence(ids.deletion, ids.tombstone, ids.audit);
    await expect(requestDeletionCommand(context, {
      sourceId: ids.source,
      reason: "Synthetic request",
      idempotencyKey: "key-04",
    }, { unitOfWork: state.unitOfWork, ids: generated, clock })).rejects.toMatchObject({
      code: "conflict",
    });
    expect(state.database.deletions.size).toBe(0);
    expect(state.database.tombstones.size).toBe(1);
    expect(state.database.auditEvents.size).toBe(0);
  });
});

function sequence(...values: string[]) {
  let index = 0;
  return { next: () => values[index++] ?? ids.audit };
}
