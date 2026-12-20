import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { ArtifactKind, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("source lineage API and shared SDK", () => {
  it("records artifacts and returns their source relationships without source fingerprints", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      API_FIXTURE_IDS.artifact,
      API_FIXTURE_IDS.artifactAudit,
    ]);
    await fixture.repositories.sources.insert({
      id: API_FIXTURE_IDS.source,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      connectorId: API_FIXTURE_IDS.connector,
      name: "Synthetic source",
      externalRef: "fixture/source-01",
      fingerprintDigest: "c".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-lineage-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-lineage-01",
        fixture.dependencies,
      ),
    });

    const created = await client.recordArtifact({
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      connectorId: API_FIXTURE_IDS.connector,
      kind: ArtifactKind.Embedding,
      locator: "fixture/vector-entry-01",
    });
    const lineage = await client.getSourceLineage({ sourceId: API_FIXTURE_IDS.source });

    expect(created.data.id).toBe(API_FIXTURE_IDS.artifact);
    expect(lineage.data.source.id).toBe(API_FIXTURE_IDS.source);
    expect(lineage.data.trace).toEqual([{
      artifactId: API_FIXTURE_IDS.artifact,
      depth: 1,
      parentIds: [API_FIXTURE_IDS.source],
    }]);
    expect(lineage.data.artifacts).toEqual([expect.objectContaining({
      id: API_FIXTURE_IDS.artifact,
      parentArtifactIds: [API_FIXTURE_IDS.source],
      kind: ArtifactKind.Embedding,
    })]);
    expect(lineage.data.source).not.toHaveProperty("fingerprintDigest");
    expect(fixture.getTransactionOrganizationId()).toBe(API_FIXTURE_IDS.organization);
    expect(fixture.database.auditEvents.size).toBe(1);
  });

  it("blocks artifact registration after a tombstone and records a resurrection event", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      API_FIXTURE_IDS.deletion,
      API_FIXTURE_IDS.tombstone,
      API_FIXTURE_IDS.deletionAudit,
      API_FIXTURE_IDS.resurrection,
      API_FIXTURE_IDS.resurrectionAudit,
    ]);
    await fixture.repositories.sources.insert({
      id: API_FIXTURE_IDS.source,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      connectorId: API_FIXTURE_IDS.connector,
      name: "Synthetic source",
      externalRef: "fixture/source-after-delete",
      fingerprintDigest: "d".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-lineage-resurrection",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-lineage-resurrection",
        fixture.dependencies,
      ),
    });
    await client.requestDeletion({
      sourceId: API_FIXTURE_IDS.source,
      reason: "Synthetic deletion",
      idempotencyKey: "lineage-resurrection-request",
    });

    const response = await routeApiRequest(new Request("https://api.test/api/v1/artifacts", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "content-type": "application/json",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
      },
      body: JSON.stringify({
        projectId: API_FIXTURE_IDS.project,
        sourceId: API_FIXTURE_IDS.source,
        connectorId: API_FIXTURE_IDS.connector,
        kind: ArtifactKind.Embedding,
        locator: "fixture/re-ingested-embedding",
        parentArtifactIds: [],
      }),
    }), "request-lineage-resurrection", fixture.dependencies);

    expect(response.status).toBe(409);
    expect(fixture.database.artifacts.size).toBe(0);
    expect(fixture.database.resurrectionEvents.size).toBe(1);
    expect(fixture.database.auditEvents.size).toBe(2);
  });
});
