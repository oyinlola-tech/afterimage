import { describe, expect, it } from "vitest";
import { ArtifactKind } from "../../packages/contracts/src";
import {
  createLineageGraphLayout,
  filterLineageArtifacts,
  getConnectedArtifactIds,
  getDownstreamArtifactIds,
  getUpstreamArtifactIds,
  type Lineage,
} from "../../apps/web/src/dashboard/lineageExplorer.utils";

const lineage: Lineage = {
  source: {
    id: "source-01",
    projectId: "project-01",
    connectorId: "connector-01",
    name: "Synthetic source",
    externalRef: "source/document",
    legalHold: false,
    deletedAt: null,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  artifacts: [
    artifact("artifact-01", ArtifactKind.Chunk, "chunk/one", ["source-01"]),
    artifact("artifact-02", ArtifactKind.Embedding, "embedding/one", ["artifact-01"]),
    artifact("artifact-03", ArtifactKind.IndexEntry, "index/one", ["artifact-02"]),
    artifact("artifact-04", ArtifactKind.Summary, "summary/one", ["artifact-01", "artifact-03"]),
  ],
};

describe("dashboard lineage explorer transformations", () => {
  it("lays out registered parents before their children and preserves diamond edges", () => {
    const layout = createLineageGraphLayout(lineage);
    const depthById = new Map(layout.nodes.map(({ id, depth }) => [id, depth]));

    expect(depthById).toEqual(new Map([
      ["source-01", 0],
      ["artifact-01", 1],
      ["artifact-02", 2],
      ["artifact-03", 3],
      ["artifact-04", 4],
    ]));
    expect(layout.edges).toHaveLength(5);
    expect(layout.edges).toContainEqual({
      id: "artifact-03-artifact-04",
      from: "artifact-03",
      to: "artifact-04",
    });
  });

  it("filters registered artifacts by text and type", () => {
    expect(filterLineageArtifacts(lineage.artifacts, "one", ArtifactKind.Embedding))
      .toEqual([lineage.artifacts[1]]);
    expect(filterLineageArtifacts(lineage.artifacts, "missing", "all")).toEqual([]);
  });

  it("returns every connected artifact once across branching paths", () => {
    expect([...getConnectedArtifactIds(lineage, "artifact-02")].sort()).toEqual([
      "artifact-01", "artifact-02", "artifact-03", "artifact-04", "source-01",
    ]);
  });

  it("traces upstream and downstream relationships without repeating a diamond node", () => {
    expect(getUpstreamArtifactIds(lineage, "artifact-04")).toEqual([
      "artifact-01", "artifact-03", "source-01", "artifact-02",
    ]);
    expect(getDownstreamArtifactIds(lineage, "artifact-01")).toEqual([
      "artifact-02", "artifact-04", "artifact-03",
    ]);
  });
});

function artifact(
  id: string,
  kind: (typeof ArtifactKind)[keyof typeof ArtifactKind],
  locator: string,
  parentArtifactIds: string[],
): Lineage["artifacts"][number] {
  return {
    id,
    projectId: "project-01",
    sourceId: "source-01",
    parentArtifactIds,
    connectorId: "connector-01",
    kind,
    locator,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}
