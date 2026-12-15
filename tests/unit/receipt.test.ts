import { describe, expect, it } from "vitest";
import { buildReceiptPayload } from "../../packages/engine/src";
import { createLocalHmacSigner, sha256Hasher } from "../../src/lib";

describe("receipt integrity primitives", () => {
  it("creates deterministic payloads that bind only checked systems", () => {
    const input = {
      version: "afterimage.receipt.v1",
      organizationId: "org-01",
      deletionId: "deletion-01",
      sourceId: "source-01",
      status: "partially_verified",
      requestedAt: "2026-01-01T00:00:00.000Z",
      completedAt: null,
      checks: [
        { artifactId: "a-02", connectorId: "connector-01", outcome: "unreachable", verdict: "unverified", observedAt: "2026-01-02T00:00:00.000Z" },
        { artifactId: "a-01", connectorId: null, outcome: "absent", verdict: "gone", observedAt: "2026-01-02T00:00:00.000Z" },
      ],
    } as const;
    const payload = buildReceiptPayload(input);
    expect(buildReceiptPayload(input)).toBe(payload);
    expect(payload).toContain('"checkedSystems":["connector-01"]');
    expect(payload).toContain('"unverifiedSystems":["connector-01"]');
  });

  it("detects payload changes using the digest and signer", () => {
    const signer = createLocalHmacSigner("test-key", "synthetic-test-secret-of-32-characters");
    const payload = "synthetic receipt payload";
    const signature = signer.sign(payload);
    expect(signer.verify(payload, signature)).toBe(true);
    expect(signer.verify(`${payload}!`, signature)).toBe(false);
    expect(sha256Hasher.digest(payload)).not.toBe(sha256Hasher.digest(`${payload}!`));
  });
});
