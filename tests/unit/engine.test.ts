import { describe, expect, it } from "vitest";
import {
  findResurrections,
  getDescendantIds,
  traceLineage,
  LineageDepthExceededError,
  type Artifact,
} from "../../packages/engine/src";

describe("getDescendantIds", () => {
  it("returns all downstream artifacts in traversal order", () => {
    const artifacts: Artifact[] = [
      { id: "chunk", parentIds: ["source"] },
      { id: "embedding", parentIds: ["chunk"] },
      { id: "cache", parentIds: ["embedding"] },
      { id: "other", parentIds: ["elsewhere"] },
    ];
    expect(getDescendantIds(artifacts, "source")).toEqual(["chunk", "embedding", "cache"]);
  });

  it("terminates on cyclic or repeated lineage edges", () => {
    const artifacts: Artifact[] = [
      { id: "chunk", parentIds: ["source"] },
      { id: "source", parentIds: ["chunk"] },
      { id: "chunk", parentIds: ["source"] },
    ];
    expect(getDescendantIds(artifacts, "source")).toEqual(["chunk"]);
  });

  it("finds descendants of artifacts with multiple upstream parents once", () => {
    const artifacts: Artifact[] = [
      { id: "chunk", parentIds: ["source-a", "source-b"] },
      { id: "embedding", parentIds: ["chunk"] },
    ];
    expect(getDescendantIds(artifacts, "source-a")).toEqual(["chunk", "embedding"]);
    expect(getDescendantIds(artifacts, "source-b")).toEqual(["chunk", "embedding"]);
  });

  it("fails instead of returning an incomplete scope beyond the depth limit", () => {
    const artifacts: Artifact[] = [
      { id: "chunk", parentIds: ["source"] },
      { id: "embedding", parentIds: ["chunk"] },
    ];
    expect(() => getDescendantIds(artifacts, "source", 1)).toThrow(LineageDepthExceededError);
  });
});

describe("traceLineage", () => {
  it("returns breadth-first depths and all recorded parents for branching lineage", () => {
    const artifacts: Artifact[] = [
      { id: "parsed", parentIds: ["source"] },
      { id: "chunk-a", parentIds: ["parsed"] },
      { id: "chunk-b", parentIds: ["parsed"] },
      { id: "embedding", parentIds: ["chunk-a", "chunk-b"] },
    ];

    expect(traceLineage(artifacts, "source")).toEqual([
      { artifactId: "parsed", depth: 1, parentIds: ["source"] },
      { artifactId: "chunk-a", depth: 2, parentIds: ["parsed"] },
      { artifactId: "chunk-b", depth: 2, parentIds: ["parsed"] },
      { artifactId: "embedding", depth: 3, parentIds: ["chunk-a", "chunk-b"] },
    ]);
  });
});

describe("findResurrections", () => {
  it("normalizes exact SHA-256 digests and returns canonical matched digests", () => {
    const result = findResurrections([
      { fingerprintDigest: "A".repeat(64), sourceId: "source", deletionId: "deletion" },
    ], ["a".repeat(64)]);

    expect(result).toEqual([{
      fingerprintDigest: "a".repeat(64),
      sourceId: "source",
      deletionId: "deletion",
    }]);
  });
});
