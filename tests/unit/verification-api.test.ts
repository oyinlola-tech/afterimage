import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { DeletionStatus, ObservationOutcome, ArtifactVerdict, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("verification history API and shared SDK", () => {
  it("lists persisted project runs newest first with their check evidence", async () => {
    const fixture = await createApiFixture(Role.Auditor);
    fixture.database.verificationRuns.set(API_FIXTURE_IDS.tombstoneOlder, {
      id: API_FIXTURE_IDS.tombstoneOlder,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      deletionId: API_FIXTURE_IDS.deletion,
      status: DeletionStatus.PartiallyVerified,
      checks: [],
      startedAt: "2026-01-01T00:00:00.000Z",
      completedAt: "2026-01-01T00:01:00.000Z",
    });
    fixture.database.verificationRuns.set(API_FIXTURE_IDS.tombstoneNewer, {
      id: API_FIXTURE_IDS.tombstoneNewer,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      deletionId: API_FIXTURE_IDS.deletion,
      status: DeletionStatus.Failed,
      checks: [{
        artifactId: API_FIXTURE_IDS.source,
        connectorId: API_FIXTURE_IDS.connector,
        outcome: ObservationOutcome.Present,
        verdict: ArtifactVerdict.Lingering,
        observedAt: "2026-01-02T00:01:00.000Z",
      }],
      startedAt: "2026-01-02T00:00:00.000Z",
      completedAt: "2026-01-02T00:01:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init), "request-verification-list-01", fixture.dependencies,
      ),
    });

    const page = await client.listVerificationRuns({ projectId: API_FIXTURE_IDS.project, limit: 1 });

    expect(page.data).toMatchObject({ total: 2, limit: 1, offset: 0 });
    expect(page.data.items[0]).toMatchObject({
      id: API_FIXTURE_IDS.tombstoneNewer,
      status: DeletionStatus.Failed,
      checks: [{ artifactId: API_FIXTURE_IDS.source, verdict: ArtifactVerdict.Lingering }],
    });
  });

  it("requires deletion-read permission and hides projects outside the organization", async () => {
    const fixture = await createApiFixture(Role.Operator);
    const request = new Request(`https://api.test/api/v1/verification-runs?projectId=${API_FIXTURE_IDS.project}`, {
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
      },
    });
    const denied = await routeApiRequest(request, "request-verification-denied-01", fixture.dependencies);
    expect(denied.status).toBe(403);

    const auditorFixture = await createApiFixture(Role.Auditor);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(new Request(input, init), "request-verification-missing-01", auditorFixture.dependencies),
    });
    await expect(client.listVerificationRuns({
      projectId: "40000000-0000-4000-8000-000000000001",
    })).rejects.toMatchObject({ status: 404 });
  });
});
