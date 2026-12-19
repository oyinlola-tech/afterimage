import { describe, expect, it } from "vitest";
import { ERROR_MESSAGES } from "../../packages/contracts/src";
import { Role } from "../../src/enums";
import { AfterimageClient } from "../../packages/sdk/src";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS as ids, createApiFixture } from "./fixtures";

describe("source registration resurrection guard", () => {
  it("blocks exact fingerprint re-ingestion and commits a resurrection event", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      ids.deletion,
      ids.tombstone,
      ids.deletionAudit,
      ids.resurrection,
      ids.resurrectionAudit,
    ]);
    await fixture.repositories.sources.insert({
      id: ids.source,
      organizationId: ids.organization,
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Synthetic original source",
      externalRef: "fixture/original",
      fingerprintDigest: "A".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-resurrection-source",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => ids.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-resurrection-source",
        fixture.dependencies,
      ),
    });
    await client.requestDeletion({
      sourceId: ids.source,
      reason: "Synthetic deletion",
      idempotencyKey: "resurrection-source-request",
    });

    const response = await routeApiRequest(new Request("https://api.test/api/v1/sources", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "content-type": "application/json",
        "x-afterimage-organization": ids.organization,
      },
      body: JSON.stringify({
        projectId: ids.project,
        connectorId: ids.connector,
        name: "Synthetic re-ingested source",
        externalRef: "fixture/re-ingested",
        fingerprintDigest: "a".repeat(64),
      }),
    }), "request-resurrection-source", fixture.dependencies);

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({
      error: { message: ERROR_MESSAGES.ResurrectionBlocked },
    });
    expect(fixture.database.sources.size).toBe(1);
    expect(fixture.database.resurrectionEvents.size).toBe(1);
    expect(fixture.database.auditEvents.size).toBe(2);
  });
});
