import { describe, expect, it } from "vitest";
import { listTombstones, AfterimageClient } from "../../packages/sdk/src";
import { Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("tombstone API and shared SDK", () => {
  it("lists tenant tombstones newest first without exposing fingerprint digests", async () => {
    const fixture = await createApiFixture(Role.Auditor);
    fixture.database.tombstones.set(API_FIXTURE_IDS.tombstoneOlder, {
      id: API_FIXTURE_IDS.tombstoneOlder,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      deletionId: API_FIXTURE_IDS.deletion,
      fingerprintDigest: "a".repeat(64),
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    fixture.database.tombstones.set(API_FIXTURE_IDS.tombstoneNewer, {
      id: API_FIXTURE_IDS.tombstoneNewer,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      deletionId: API_FIXTURE_IDS.deletion,
      fingerprintDigest: "b".repeat(64),
      createdAt: "2026-01-02T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) =>
        routeApiRequest(new Request(input, init), "request-tombstone-list-01", fixture.dependencies),
    });

    const page = await listTombstones(client, {
      projectId: API_FIXTURE_IDS.project,
      limit: 1,
      offset: 0,
    });

    expect(page.data).toMatchObject({ total: 2, limit: 1, offset: 0 });
    expect(page.data.items[0]?.id).toBe(API_FIXTURE_IDS.tombstoneNewer);
    expect(page.data.items[0]).not.toHaveProperty("fingerprintDigest");
  });

  it("denies tombstone reads to a user without organization membership", async () => {
    const fixture = await createApiFixture(Role.Operator);
    const request = new Request("https://api.test/api/v1/tombstones?projectId=" + API_FIXTURE_IDS.project, {
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
      },
    });

    const dependencies = {
      ...fixture.dependencies,
      authenticator: { authenticate: async () => ({ userId: "synthetic-outsider" }) },
    };
    const response = await routeApiRequest(request, "request-tombstone-denied-01", dependencies);

    expect(response.status).toBe(403);
  });
});
