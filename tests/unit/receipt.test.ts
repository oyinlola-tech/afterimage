import { describe, expect, it } from "vitest";
import { buildReceiptPayload } from "../../packages/engine/src";
import { RECEIPT_LIMITATIONS, RECEIPT_VERSION } from "../../src/constants";
import {
  ArtifactVerdict,
  DeletionAttemptResult,
  DeletionOperation,
  DeletionStatus,
  ObservationOutcome,
  RetryState,
} from "../../src/enums";
import { createLocalHmacSigner, sha256Hasher } from "../../src/lib";

describe("receipt integrity primitives", () => {
  it("creates deterministic payloads that bind only checked systems", () => {
    const input = {
      version: RECEIPT_VERSION,
      organizationId: "org-01",
      deletionId: "deletion-01",
      sourceId: "source-01",
      artifactIds: ["source-01", "a-02", "a-01"],
      registeredSystems: [
        { id: "connector-02", name: "Synthetic vector store", kind: "vector_index" },
        { id: "connector-01", name: "Synthetic object store", kind: "object_store" },
      ],
      status: DeletionStatus.PartiallyVerified,
      requestedAt: "2026-01-01T00:00:00.000Z",
      completedAt: null,
      checks: [
        { artifactId: "a-02", connectorId: "connector-01", outcome: ObservationOutcome.Unreachable, verdict: ArtifactVerdict.Unverified, observedAt: "2026-01-02T00:00:00.000Z" },
        { artifactId: "a-01", connectorId: null, outcome: ObservationOutcome.Absent, verdict: ArtifactVerdict.Gone, observedAt: "2026-01-02T00:00:00.000Z" },
      ],
      attempts: [
        {
          scopeKey: "artifact:a-02",
          connectorId: "connector-01",
          artifactId: "a-02",
          attemptNumber: 1,
          operation: DeletionOperation.Delete,
          result: DeletionAttemptResult.SimulatedRetained,
          errorClass: null,
          retryState: RetryState.NotScheduled,
          startedAt: "2026-01-02T00:00:00.000Z",
          completedAt: "2026-01-02T00:00:00.000Z",
        },
      ],
    } as const;
    const payload = buildReceiptPayload(input);
    expect(buildReceiptPayload(input)).toBe(payload);
    expect(payload).toContain('"checkedSystems":["connector-01"]');
    expect(payload).toContain('"unverifiedSystems":["connector-01"]');
    expect(payload).toContain('"attemptedSystems":["connector-01"]');
    expect(payload).toContain('"artifactIds":["a-01","a-02","source-01"]');
    expect(payload).toContain('"systemsNotChecked":[{"id":"connector-02"');
    expect(payload).toContain(RECEIPT_LIMITATIONS.PhysicalErasureNotProven);
    expect(payload).toContain('"simulated_retained"');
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
