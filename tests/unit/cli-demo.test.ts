import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ArtifactKind,
  DeletionAttemptResult,
  DeletionStatus,
  ObservationOutcome,
  SIMULATED_CONNECTOR_ENDPOINTS,
  VerificationStatus,
} from "../../packages/contracts/src";
import { AfterimageClient } from "../../packages/sdk/src";
import { seedDemoScenario } from "../../apps/cli/src/commands/demo.command";
import { processDeletionJob } from "../../src/jobs";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("CLI synthetic demo seed", () => {
  const temporaryDirectories: string[] = [];

  afterEach(async () => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true })));
  });

  it("creates the synthetic organization, source, connectors, and linked artifact graph through the API", async () => {
    const fixture = await createApiFixture();
    const directory = await mkdtemp(join(tmpdir(), "afterimage-demo-"));
    temporaryDirectories.push(directory);
    const configPath = join(directory, "afterimage.config.json");
    await writeFile(configPath, JSON.stringify({
      version: 1,
      apiUrl: "https://api.test",
      organizationId: API_FIXTURE_IDS.organization,
      project: { name: "Fixture project" },
    }));
    let requestNumber = 0;
    vi.stubEnv("AFTERIMAGE_CONFIG", configPath);
    vi.stubEnv("AFTERIMAGE_TOKEN", "synthetic-token");
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
      requestNumber += 1;
      return routeApiRequest(new Request(input, init), `request-demo-${requestNumber}`, fixture.dependencies);
    });
    vi.spyOn(console, "log").mockImplementation(() => undefined);

    await seedDemoScenario({ json: true });

    const demoOrganization = [...fixture.database.organizations.values()].find(({ name }) => name === "Demo Enterprise");
    expect(demoOrganization).toBeDefined();
    const demoProject = [...fixture.database.projects.values()].find(({ name }) => name === "Enterprise Knowledge Assistant");
    expect(demoProject?.organizationId).toBe(demoOrganization?.id);
    const source = [...fixture.database.sources.values()].find(({ externalRef }) =>
      externalRef === "synthetic://employee-001/document");
    expect(source?.projectId).toBe(demoProject?.id);
    const artifacts = [...fixture.database.artifacts.values()].filter(({ projectId }) => projectId === demoProject?.id);
    expect(artifacts).toHaveLength(10);
    expect(artifacts.some(({ kind }) => kind === ArtifactKind.ParsedText)).toBe(true);
    const vectorRecord = artifacts.find(({ locator }) => locator === "synthetic://employee-001/vector/record");
    expect(vectorRecord?.parentArtifactIds).toHaveLength(3);
    expect(vectorRecord?.parentArtifactIds.every((id) => artifacts.some((artifact) => artifact.id === id))).toBe(true);
    expect([...fixture.database.connectors.values()].some(({ endpointRef }) =>
      endpointRef === SIMULATED_CONNECTOR_ENDPOINTS.RetainOnce)).toBe(true);
    expect(requestNumber).toBe(18);

    if (!demoOrganization || !demoProject || !source) throw new Error("Seeded demo records are unavailable");
    const createClient = (requestId: string) => new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => requestId,
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => demoOrganization.id,
      fetcher: async (input, init) => routeApiRequest(new Request(input, init), requestId, fixture.dependencies),
    });
    const dashboardClient = createClient("request-dashboard-client");
    const cliClient = createClient("request-cli-client");
    const lineage = await dashboardClient.getSourceLineage({ sourceId: source.id });
    expect(lineage.data.artifacts).toHaveLength(10);

    const deletion = await dashboardClient.requestDeletion({
      sourceId: source.id,
      reason: "Synthetic demo lifecycle",
      idempotencyKey: "synthetic-demo-deletion-01",
    });
    expect((await cliClient.getDeletion({ deletionId: deletion.data.id })).data.id).toBe(deletion.data.id);
    const execution = await cliClient.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-demo-execution-01",
    });
    const executionUnitOfWork = fixture.dependencies.deletionExecutionUnitOfWork;
    const connectors = fixture.dependencies.deletionConnectors;
    if (!executionUnitOfWork || !connectors) throw new Error("Demo worker dependencies are unavailable");
    for (const jobId of execution.data.jobIds) {
      await processDeletionJob(demoOrganization.id, jobId, {
        unitOfWork: executionUnitOfWork,
        connectors,
        clock: fixture.dependencies.clock,
        ids: fixture.dependencies.ids,
      });
    }
    const firstHistory = await dashboardClient.getDeletionExecution({ deletionId: deletion.data.id });
    const retainedScopeKeys = firstHistory.data.items
      .filter(({ result }) => result === DeletionAttemptResult.SimulatedRetained)
      .map(({ scopeKey }) => scopeKey);
    expect(retainedScopeKeys.length).toBeGreaterThan(0);
    const retry = await cliClient.executeDeletion({
      deletionId: deletion.data.id,
      idempotencyKey: "synthetic-demo-execution-02",
      scopeKeys: retainedScopeKeys,
    });
    for (const jobId of retry.data.jobIds) {
      await processDeletionJob(demoOrganization.id, jobId, {
        unitOfWork: executionUnitOfWork,
        connectors,
        clock: fixture.dependencies.clock,
        ids: fixture.dependencies.ids,
      });
    }
    const retriedHistory = await dashboardClient.getDeletionExecution({ deletionId: deletion.data.id });
    expect(retriedHistory.data.items.some(({ result }) => result === DeletionAttemptResult.SimulatedDeleted)).toBe(true);
    const verification = await dashboardClient.runVerification({ deletionId: deletion.data.id });
    expect(verification.data.status).not.toBe(VerificationStatus.Verified);
    expect(verification.data.checks.every(({ outcome }) => outcome === ObservationOutcome.Unreachable)).toBe(true);
    expect((await cliClient.listVerificationRuns({ projectId: demoProject.id })).data.total).toBe(1);
    const receipt = await cliClient.issueReceipt({ deletionId: deletion.data.id });
    expect((await dashboardClient.getReceipt({ receiptId: receipt.data.receipt.id })).data.signatureValid).toBe(true);
    const checked = await cliClient.checkResurrections({
      projectId: demoProject.id,
      fingerprintDigests: [source.fingerprintDigest],
    });
    expect(checked.data.items).toHaveLength(1);
    expect((await dashboardClient.listResurrections({ projectId: demoProject.id })).data.total).toBe(1);
    expect((await dashboardClient.getDeletion({ deletionId: deletion.data.id })).data.status)
      .not.toBe(DeletionStatus.Verified);
  });
});
