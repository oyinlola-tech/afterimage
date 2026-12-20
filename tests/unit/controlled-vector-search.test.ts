import { describe, expect, it } from "vitest";
import { rankControlledVectors } from "../../src/connectors";
import { recordArtifactSchema, artifactRecordSchema } from "../../packages/contracts/src";

describe("controlled vector ranking", () => {
  it("accepts nonzero embeddings on registration and excludes them from record views", () => {
    const id = "10000000-0000-4000-8000-000000000101";
    const input = { projectId: id, sourceId: id, connectorId: id, kind: "embedding", locator: "synthetic/vector" };
    expect(recordArtifactSchema.safeParse({ ...input, embedding: [0, 0] }).success).toBe(false);
    expect(recordArtifactSchema.safeParse({ ...input, embedding: [1, 0] }).success).toBe(true);
    expect(artifactRecordSchema.safeParse({
      ...input, id, organizationId: id, createdAt: "2026-01-01T00:00:00.000Z", embedding: [1, 0],
    }).success).toBe(false);
  });
  it("ranks by cosine similarity with deterministic ties", () => {
    expect(rankControlledVectors([1, 0], [
      { locator: "b", embedding: [2, 0] },
      { locator: "a", embedding: [1, 0] },
      { locator: "c", embedding: [0, 1] },
      { locator: "invalid", embedding: [0, 0] },
    ], 2).map(({ locator }) => locator)).toEqual(["a", "b"]);
  });

  it("rejects invalid queries and limits", () => {
    expect(() => rankControlledVectors([0], [], 1)).toThrow(RangeError);
    expect(() => rankControlledVectors([NaN], [], 1)).toThrow(RangeError);
    expect(() => rankControlledVectors([1], [], 0)).toThrow(RangeError);
  });
});
