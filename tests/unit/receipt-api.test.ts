import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { receiptPayloadSchema } from "../../packages/contracts/src";
import { DeletionStatus, Role } from "../../src/enums";
import { sha256Hasher } from "../../src/lib";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("receipt API and shared SDK", () => {
  it("issues a tenant-scoped signed receipt and verifies it when read", async () => {
    const fixture = await createApiFixture(Role.Operator, [
      API_FIXTURE_IDS.receipt,
      API_FIXTURE_IDS.receiptAudit,
    ]);
    await fixture.repositories.deletions.insert({
      id: API_FIXTURE_IDS.deletion,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      sourceId: API_FIXTURE_IDS.source,
      status: DeletionStatus.Requested,
      reason: "Synthetic receipt test",
      idempotencyKey: "receipt-test-01",
      requestedBy: "synthetic-user-01",
      artifactIds: [API_FIXTURE_IDS.source],
      checks: [],
      requestedAt: "2026-01-02T00:00:00.000Z",
      completedAt: null,
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-receipt-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-receipt-01",
        fixture.dependencies,
      ),
    });

    const issued = await client.issueReceipt({ deletionId: API_FIXTURE_IDS.deletion });
    const replayed = await client.issueReceipt({ deletionId: API_FIXTURE_IDS.deletion });
    const loaded = await client.getReceipt({ receiptId: issued.data.receipt.id });
    const payload = receiptPayloadSchema.parse(JSON.parse(issued.data.receipt.payload));

    expect(issued.data.receipt.id).toBe(API_FIXTURE_IDS.receipt);
    expect(replayed.data.receipt.id).toBe(issued.data.receipt.id);
    expect(issued.data.digestValid).toBe(true);
    expect(issued.data.signatureValid).toBe(true);
    expect(loaded.data.digestValid).toBe(true);
    expect(loaded.data.signatureValid).toBe(true);
    expect(payload.artifactIds).toEqual([API_FIXTURE_IDS.source]);
    expect(payload.registeredSystems.map((system) => system.id)).toContain(API_FIXTURE_IDS.connector);
    expect(payload.systemsNotChecked.map((system) => system.id)).toContain(API_FIXTURE_IDS.connector);
    expect(sha256Hasher.digest(loaded.data.receipt.payload)).toBe(loaded.data.receipt.digest);
    expect(fixture.database.auditEvents.size).toBe(1);
    expect(fixture.getTransactionOrganizationId()).toBe(API_FIXTURE_IDS.organization);
  });

  it("requires receipt-issue permission", async () => {
    const fixture = await createApiFixture(Role.Auditor);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-receipt-permission",
        fixture.dependencies,
      ),
    });

    await expect(client.issueReceipt({ deletionId: API_FIXTURE_IDS.deletion }))
      .rejects.toMatchObject({ status: 403 });
  });
});
