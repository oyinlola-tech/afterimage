import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { ArtifactKind, DeletionScopeBlockReason, DeletionStatus, Role } from "../../src/enums";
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
    await fixture.repositories.artifacts.insert({
      id: API_FIXTURE_IDS.artifact,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      parentArtifactIds: [API_FIXTURE_IDS.source],
      connectorId: API_FIXTURE_IDS.connector,
      kind: ArtifactKind.Chunk,
      locator: "fixture/source-delete-01/chunk",
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const responseStatuses: number[] = [];
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-deletion-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => {
        const response = await routeApiRequest(
          new Request(input, init),
          "request-deletion-01",
          fixture.dependencies,
        );
        responseStatuses.push(response.status);
        return response;
      },
    });
    const input = {
      sourceId: API_FIXTURE_IDS.source,
      reason: "Synthetic privacy request",
      idempotencyKey: "synthetic-delete-key-01",
    };

    const preview = await client.previewDeletionScope({ sourceId: API_FIXTURE_IDS.source });
    expect(preview.data.blockedReason).toBeNull();
    expect(preview.data.artifactIds).toEqual([API_FIXTURE_IDS.source, API_FIXTURE_IDS.artifact]);
    expect(preview.data.artifacts.map(({ id }) => id)).toEqual([API_FIXTURE_IDS.artifact]);
    const created = await client.requestDeletion(input);
    const replayed = await client.requestDeletion(input);
    const read = await client.getDeletion({ deletionId: created.data.id });
    const listed = await client.listDeletions({ projectId: API_FIXTURE_IDS.project });

    expect(responseStatuses).toEqual([200, 201, 200, 200, 200]);
    expect(created.data).toMatchObject({
      status: DeletionStatus.Requested,
      artifactIds: [API_FIXTURE_IDS.source, API_FIXTURE_IDS.artifact],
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
    const blockedPreview = await client.previewDeletionScope({ sourceId: API_FIXTURE_IDS.source });
    expect(blockedPreview.data.blockedReason).toBe(DeletionScopeBlockReason.TombstoneExists);
  });
});
