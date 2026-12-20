import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { AuditAction, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS as ids, createApiFixture } from "./fixtures";

async function insertSource(repositories: Awaited<ReturnType<typeof createApiFixture>>["repositories"]): Promise<void> {
  await repositories.sources.insert({
    id: ids.source,
    organizationId: ids.organization,
    projectId: ids.project,
    connectorId: ids.connector,
    name: "Synthetic employee source",
    externalRef: "fixture/employee-01",
    fingerprintDigest: "a".repeat(64),
    legalHold: false,
    deletedAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  });
}

describe("source legal-hold API", () => {
  it("audits owner transitions, treats repeated states as no-ops, and blocks deletion", async () => {
    const { database, repositories, dependencies, getTransactionOrganizationId } = await createApiFixture(Role.Owner);
    await insertSource(repositories);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-source-hold-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => ids.organization,
      fetcher: async (input, init) => {
        const request = new Request(input, init);
        return routeApiRequest(request, "request-source-hold-01", dependencies);
      },
    });

    const held = await client.setSourceLegalHold({ sourceId: ids.source, held: true });
    await client.setSourceLegalHold({ sourceId: ids.source, held: true });
    const released = await client.setSourceLegalHold({ sourceId: ids.source, held: false });
    await client.setSourceLegalHold({ sourceId: ids.source, held: true });
    const deletionRequest = new Request("https://api.test/api/v1/deletions", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": ids.organization,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sourceId: ids.source,
        reason: "Synthetic legal hold coverage",
        idempotencyKey: "source-hold-delete-01",
      }),
    });
    const blockedDeletion = await routeApiRequest(deletionRequest, "request-source-hold-block", dependencies);

    expect(held.data.legalHold).toBe(true);
    expect(released.data.legalHold).toBe(false);
    expect(database.sources.get(ids.source)?.legalHold).toBe(true);
    expect([...database.auditEvents.values()].filter(({ action }) => action === AuditAction.SourceLegalHoldEnabled)).toHaveLength(2);
    expect([...database.auditEvents.values()].filter(({ action }) => action === AuditAction.SourceLegalHoldReleased)).toHaveLength(1);
    expect(blockedDeletion.status).toBe(423);
    expect(getTransactionOrganizationId()).toBe(ids.organization);
  });

  it("denies legal-hold changes to operators", async () => {
    const { repositories, dependencies } = await createApiFixture();
    await insertSource(repositories);
    const request = new Request("https://api.test/api/v1/sources/legal-hold", {
      method: "PUT",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": ids.organization,
        "content-type": "application/json",
      },
      body: JSON.stringify({ sourceId: ids.source, held: true }),
    });

    const response = await routeApiRequest(request, "request-source-hold-denied", dependencies);

    expect(response.status).toBe(403);
  });
});
