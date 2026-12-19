import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { DeletionStatus, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("deletion request API and shared SDK", () => {
  it("stores a tenant-scoped request and tombstone, then supports safe replay and read", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      API_FIXTURE_IDS.deletion,
      API_FIXTURE_IDS.tombstone,
      API_FIXTURE_IDS.deletionAudit,
    ]);
    await fixture.repositories.sources.insert({
      id: API_FIXTURE_IDS.source,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      connectorId: API_FIXTURE_IDS.connector,
      name: "Synthetic source",
      externalRef: "fixture/source-delete-01",
      fingerprintDigest: "d".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-deletion-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-deletion-01",
        fixture.dependencies,
      ),
    });
    const input = {
      sourceId: API_FIXTURE_IDS.source,
      reason: "Synthetic privacy request",
      idempotencyKey: "synthetic-delete-key-01",
    };

    const created = await client.requestDeletion(input);
    const replayed = await client.requestDeletion(input);
    const read = await client.getDeletion({ deletionId: created.data.id });
    const listed = await client.listDeletions({ projectId: API_FIXTURE_IDS.project });

    expect(created.status).toBe(201);
    expect(replayed.status).toBe(200);
    expect(created.data).toMatchObject({
      status: DeletionStatus.Requested,
      artifactIds: [API_FIXTURE_IDS.source],
      checks: [],
    });
    expect(replayed.data.id).toBe(created.data.id);
    expect(read.data.id).toBe(created.data.id);
    expect(listed.data.items.map(({ id }) => id)).toContain(created.data.id);
    expect(listed.data.total).toBe(1);
    expect(fixture.database.deletions.size).toBe(1);
    expect(fixture.database.tombstones.size).toBe(1);
    expect(fixture.database.auditEvents.size).toBe(1);
    expect(fixture.getTransactionOrganizationId()).toBe(API_FIXTURE_IDS.organization);
  });
});
