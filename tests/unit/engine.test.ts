import { describe, expect, it } from "vitest";
import { getDescendantIds, type Artifact } from "../../packages/engine/src";

describe("getDescendantIds", () => {
  it("returns all downstream artifacts in traversal order", () => {
    const artifacts: Artifact[] = [
      { id: "chunk", parentId: "source" },
      { id: "embedding", parentId: "chunk" },
      { id: "cache", parentId: "embedding" },
      { id: "other", parentId: "elsewhere" },
    ];
    expect(getDescendantIds(artifacts, "source")).toEqual(["chunk", "embedding", "cache"]);
  });

  it("terminates on cyclic or repeated lineage edges", () => {
    const artifacts: Artifact[] = [
      { id: "chunk", parentId: "source" },
      { id: "source", parentId: "chunk" },
      { id: "chunk", parentId: "source" },
    ];
    expect(getDescendantIds(artifacts, "source")).toEqual(["chunk"]);
  });
});
