import { describe, expect, it } from "vitest";
import { getDescendantIds, LineageDepthExceededError, type Artifact } from "../../packages/engine/src";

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
