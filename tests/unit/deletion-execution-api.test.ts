import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { API_PATHS, HEADERS } from "../../packages/contracts/src";
import { SIMULATED_CONNECTOR_ENDPOINTS } from "../../src/constants";
import {
  ArtifactKind,
  ConnectorCapability,
  DeletionAttemptResult,
  DeletionJobStatus,
  DeletionStatus,
  Role,
  SystemKind,
} from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { processDeletionJob } from "../../src/jobs";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("deletion execution API and shared SDK", () => {
  it("queues idempotent attempts and processes them outside the request transaction", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      API_FIXTURE_IDS.deletion,
      API_FIXTURE_IDS.tombstone,
      API_FIXTURE_IDS.deletionAudit,
      API_FIXTURE_IDS.executionSourceAttempt,
      API_FIXTURE_IDS.executionArtifactAttempt,
      API_FIXTURE_IDS.executionAudit,
      API_FIXTURE_IDS.retrySourceAttempt,
      API_FIXTURE_IDS.retryArtifactAttempt,
      API_FIXTURE_IDS.retryAudit,
    ]);
    await fixture.repositories.connectors.insert({
      id: API_FIXTURE_IDS.simulationConnector,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      name: "Synthetic retain-once adapter",
      systemKind: SystemKind.Simulation,
      endpointRef: SIMULATED_CONNECTOR_ENDPOINTS.RetainOnce,
      capabilities: [ConnectorCapability.Delete],
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    await fixture.repositories.sources.insert({
      id: API_FIXTURE_IDS.source,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      connectorId: API_FIXTURE_IDS.simulationConnector,
      name: "Synthetic source",
      externalRef: "fixture/retain-once-source",
      fingerprintDigest: "d".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    await fixture.repositories.artifacts.insert({
      id: API_FIXTURE_IDS.simulationArtifact,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      parentArtifactIds: [API_FIXTURE_IDS.source],
      connectorId: API_FIXTURE_IDS.simulationConnector,
      kind: ArtifactKind.Chunk,
      locator: "fixture/chunk-01",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-deletion-execution",
        fixture.dependencies,
      ),
    });
    const deletion = await client.requestDeletion({
      sourceId: API_FIXTURE_IDS.source,
      reason: "Synthetic deletion execution test",
      idempotencyKey: "synthetic-execution-request",
    });

    const first = await client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-execution-01",
    });
    const replay = await client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-execution-01",
    });

    expect(first.data.status).toBe(DeletionStatus.Requested);
    expect(first.data.items.map(({ result }) => result)).toEqual([
      DeletionAttemptResult.Pending,
      DeletionAttemptResult.Pending,
    ]);
    expect(first.data.jobIds).toHaveLength(2);
    expect(replay.data.items.map(({ id }) => id)).toEqual(first.data.items.map(({ id }) => id));
    expect(replay.data.jobIds).toEqual(first.data.jobIds);
    const pendingScopeKey = first.data.items[0]?.scopeKey;
    if (!pendingScopeKey) throw new Error("The pending attempt scope key is missing");
    await expect(client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-retry-pending",
      scopeKeys: [pendingScopeKey],
    })).rejects.toMatchObject({ status: 409 });
    const executionUnitOfWork = fixture.dependencies.deletionExecutionUnitOfWork;
    const connectors = fixture.dependencies.deletionConnectors;
    if (!executionUnitOfWork || !connectors) throw new Error("Worker dependencies are unavailable");
    const transientFailure = {
      forSystem: () => ({
        deleteArtifact: async () => { throw new Error("Synthetic provider timeout"); },
      }),
    };
    await expect(processDeletionJob(API_FIXTURE_IDS.organization, first.data.jobIds[0], {
      unitOfWork: executionUnitOfWork,
      connectors: transientFailure,
      clock: fixture.dependencies.clock,
      ids: fixture.dependencies.ids,
    })).rejects.toThrow("Synthetic provider timeout");
    const releasedJob = fixture.database.deletionJobs.get(first.data.jobIds[0]);
    expect(releasedJob?.status).toBe(DeletionJobStatus.Pending);
    expect(releasedJob?.claimCount).toBe(1);
    for (const jobId of first.data.jobIds) {
      await processDeletionJob(API_FIXTURE_IDS.organization, jobId, {
        unitOfWork: executionUnitOfWork,
        connectors,
        clock: fixture.dependencies.clock,
        ids: fixture.dependencies.ids,
      });
    }
    const retryScopeKey = first.data.items[0]?.scopeKey;
    if (!retryScopeKey) throw new Error("The source attempt scope key is missing");
    const retry = await client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-execution-02",
      scopeKeys: [retryScopeKey],
    });
    const retryReplay = await client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-execution-02",
      scopeKeys: [retryScopeKey],
    });
    expect(retry.data.jobIds).toHaveLength(1);
    expect(retry.data.items.map(({ scopeKey }) => scopeKey)).toEqual([retryScopeKey]);
    expect(retryReplay.data.items.map(({ id }) => id)).toEqual(retry.data.items.map(({ id }) => id));
    await expect(client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-execution-02",
      scopeKeys: first.data.items.map(({ scopeKey }) => scopeKey),
    })).rejects.toMatchObject({ status: 409 });
    await expect(client.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-execution-03",
      scopeKeys: [retryScopeKey],
    })).rejects.toMatchObject({ status: 409 });
    for (const jobId of retry.data.jobIds) {
      await processDeletionJob(API_FIXTURE_IDS.organization, jobId, {
        unitOfWork: executionUnitOfWork,
        connectors,
        clock: fixture.dependencies.clock,
        ids: fixture.dependencies.ids,
      });
    }
    const outcomes = [...fixture.database.deletionAttempts.values()].map(({ result }) => result);
    expect(outcomes).toEqual([
      DeletionAttemptResult.SimulatedRetained,
      DeletionAttemptResult.SimulatedRetained,
      DeletionAttemptResult.SimulatedDeleted,
    ]);
    const history = await client.getDeletionExecution({ deletionId: deletion.data.id });
    expect(history.data.items.map(({ result }) => result)).toEqual(outcomes);
    expect(history.data.items.map(({ job }) => job?.status)).toEqual([
      DeletionJobStatus.Completed,
      DeletionJobStatus.Completed,
      DeletionJobStatus.Completed,
      DeletionJobStatus.Completed,
    ]);
    const crossOrganizationRead = await routeApiRequest(new Request(
      `https://api.test${API_PATHS.deletionExecutions}?deletionId=${deletion.data.id}`,
      {
        headers: {
          authorization: "Bearer synthetic-token",
          [HEADERS.tenant]: "20000000-0000-4000-8000-000000000001",
        },
      },
    ), "request-cross-organization-history", fixture.dependencies);
    expect(crossOrganizationRead.status).toBe(403);
    expect(fixture.database.deletionAttempts.size).toBe(4);
    expect(fixture.database.deletions.get(API_FIXTURE_IDS.deletion)?.status).toBe(DeletionStatus.Requested);
  });
});
