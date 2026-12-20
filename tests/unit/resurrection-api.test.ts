import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { ResurrectionDisposition, ResurrectionResolution, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("resurrection API and shared SDK", () => {
  it("records an administrator's resolution and rejects a second resolution", async () => {
    const fixture = await createApiFixture(Role.Admin);
    await fixture.repositories.resurrectionEvents.insert({
      id: API_FIXTURE_IDS.resurrection,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      tombstoneId: API_FIXTURE_IDS.tombstone,
      fingerprintDigest: "e".repeat(64),
      disposition: ResurrectionDisposition.Detected,
      detectedAt: "2026-01-01T00:00:00.000Z",
      resolution: null,
      resolvedAt: null,
    });
    const request = () => new Request("https://api.test/api/v1/resurrections", {
      method: "PUT",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
        "content-type": "application/json",
      },
      body: JSON.stringify({ eventId: API_FIXTURE_IDS.resurrection, resolution: ResurrectionResolution.AcceptedRisk }),
    });
    expect((await routeApiRequest(request(), "resolve", fixture.dependencies)).status).toBe(200);
    expect((await routeApiRequest(request(), "resolve", fixture.dependencies)).status).toBe(409);
    expect(await fixture.repositories.resurrectionEvents.findById(API_FIXTURE_IDS.organization, API_FIXTURE_IDS.resurrection))
      .toMatchObject({ resolution: ResurrectionResolution.AcceptedRisk, resolvedAt: "2026-01-02T00:00:00.000Z" });
    expect(fixture.database.auditEvents.size).toBe(1);
  });
  it("records and lists matching tombstones without returning fingerprint digests", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      API_FIXTURE_IDS.resurrection,
      API_FIXTURE_IDS.resurrectionAudit,
    ]);
    const fingerprintDigest = "e".repeat(64);
    await fixture.repositories.tombstones.insert({
      id: API_FIXTURE_IDS.tombstone,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      deletionId: API_FIXTURE_IDS.deletion,
      fingerprintDigest,
      createdAt: "2026-01-02T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-resurrection-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-resurrection-01",
        fixture.dependencies,
      ),
    });

    const checked = await client.checkResurrections({
      projectId: API_FIXTURE_IDS.project,
      fingerprintDigests: [fingerprintDigest.toUpperCase()],
    });
    const listed = await client.listResurrections({ projectId: API_FIXTURE_IDS.project });
    const unmatched = await client.checkResurrections({
      projectId: API_FIXTURE_IDS.project,
      fingerprintDigests: ["f".repeat(64)],
    });

    expect(checked.data.items).toHaveLength(1);
    expect(checked.data.items[0]).toMatchObject({
      id: API_FIXTURE_IDS.resurrection,
      sourceId: API_FIXTURE_IDS.source,
      tombstoneId: API_FIXTURE_IDS.tombstone,
      disposition: ResurrectionDisposition.Detected,
    });
    expect(checked.data.items[0]).not.toHaveProperty("fingerprintDigest");
    expect(listed.data.items).toHaveLength(1);
    expect(unmatched.data.items).toEqual([]);
    expect(fixture.database.auditEvents.size).toBe(1);
    expect(fixture.getTransactionOrganizationId()).toBe(API_FIXTURE_IDS.organization);
  });
});
