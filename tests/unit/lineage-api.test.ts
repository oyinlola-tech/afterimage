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
    expect(lineage.data.artifacts).toEqual([expect.objectContaining({
      id: API_FIXTURE_IDS.artifact,
      parentArtifactIds: [API_FIXTURE_IDS.source],
      kind: ArtifactKind.Embedding,
    })]);
    expect(lineage.data.source).not.toHaveProperty("fingerprintDigest");
    expect(fixture.getTransactionOrganizationId()).toBe(API_FIXTURE_IDS.organization);
    expect(fixture.database.auditEvents.size).toBe(1);
  });
});
