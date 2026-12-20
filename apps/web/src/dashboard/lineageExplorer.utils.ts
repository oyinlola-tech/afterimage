import type { ArtifactKind, SourceLineageResponse } from "@afterimage/contracts";

export type Lineage = SourceLineageResponse["data"];
export type LineageArtifact = Lineage["artifacts"][number];
export type LineageKindFilter = "all" | ArtifactKind;
export type LineageGraphNode = {
  id: string;
  depth: number;
  row: number;
  label: string;
  kind: string;
  parentIds: string[];
};
export type LineageGraphEdge = { id: string; from: string; to: string };
export type LineageGraphLayout = {
  nodes: LineageGraphNode[];
  edges: LineageGraphEdge[];
  width: number;
  height: number;
};

const GRAPH_CARD_WIDTH = 210;
const GRAPH_CARD_HEIGHT = 82;
const GRAPH_COLUMN_GAP = 54;
const GRAPH_ROW_GAP = 24;
const GRAPH_PADDING = 18;

export function createLineageGraphLayout(lineage: Lineage): LineageGraphLayout {
  const artifactById = new Map(lineage.artifacts.map((artifact) => [artifact.id, artifact]));
  const depths = new Map([[lineage.source.id, 0]]);
  const visiting = new Set<string>();
  const getDepth = (id: string): number => {
    const knownDepth = depths.get(id);
    if (knownDepth !== undefined) return knownDepth;
    const artifact = artifactById.get(id);
    if (!artifact || visiting.has(id)) return 0;
    visiting.add(id);
    const parentDepths = artifact.parentArtifactIds.map(getDepth);
    visiting.delete(id);
    const depth = Math.max(0, ...parentDepths) + 1;
    depths.set(id, depth);
    return depth;
  };
  lineage.artifacts.forEach((artifact) => getDepth(artifact.id));

  const levels = new Map<number, LineageGraphNode[]>();
  levels.set(0, [{ id: lineage.source.id, depth: 0, row: 0, label: lineage.source.name, kind: "Source", parentIds: [] }]);
  for (const artifact of lineage.artifacts) {
    const depth = depths.get(artifact.id) ?? 1;
    const nodes = levels.get(depth) ?? [];
    nodes.push({
      id: artifact.id,
      depth,
      row: nodes.length,
      label: artifact.locator,
      kind: artifact.kind.replaceAll("_", " "),
      parentIds: artifact.parentArtifactIds,
    });
    levels.set(depth, nodes);
  }

  const nodes = [...levels.values()].flat();
  const nodeIds = new Set(nodes.map(({ id }) => id));
  const edges = nodes.flatMap((node) => node.parentIds
    .filter((parentId) => nodeIds.has(parentId))
    .map((parentId) => ({ id: `${parentId}-${node.id}`, from: parentId, to: node.id })));
  const maxDepth = Math.max(...nodes.map(({ depth }) => depth));
  const maxRows = Math.max(...[...levels.values()].map((level) => level.length));
  return {
    nodes,
    edges,
    width: GRAPH_PADDING * 2 + (maxDepth + 1) * GRAPH_CARD_WIDTH + maxDepth * GRAPH_COLUMN_GAP,
    height: GRAPH_PADDING * 2 + maxRows * GRAPH_CARD_HEIGHT + (maxRows - 1) * GRAPH_ROW_GAP,
  };
}

export function filterLineageArtifacts(
  artifacts: readonly LineageArtifact[],
  search: string,
  kindFilter: LineageKindFilter,
): LineageArtifact[] {
  const normalizedSearch = search.toLocaleLowerCase();
  return artifacts.filter((artifact) => {
    const searchableFields = `${artifact.kind} ${artifact.locator} ${artifact.id}`.toLocaleLowerCase();
    return searchableFields.includes(normalizedSearch) &&
      (kindFilter === "all" || artifact.kind === kindFilter);
  });
}

export function getConnectedArtifactIds(lineage: Lineage, selectedId: string): Set<string> {
  const related = new Set([selectedId]);
  const parentsById = new Map(lineage.artifacts.map((artifact) => [artifact.id, artifact.parentArtifactIds]));
  const childrenById = getChildrenById(lineage.artifacts);
  const pending = [
    ...(parentsById.get(selectedId) ?? []),
    ...(childrenById.get(selectedId) ?? []),
  ];
  let cursor = 0;
  while (cursor < pending.length) {
    const currentId = pending[cursor++];
    if (!currentId || related.has(currentId)) continue;
    related.add(currentId);
    pending.push(...(parentsById.get(currentId) ?? []), ...(childrenById.get(currentId) ?? []));
  }
  return related;
}

export function getUpstreamArtifactIds(lineage: Lineage, artifactId: string): string[] {
  const parentsById = new Map(lineage.artifacts.map((artifact) => [artifact.id, artifact.parentArtifactIds]));
  return traceLineage(parentsById.get(artifactId) ?? [], parentsById, lineage.source.id);
}

export function getDownstreamArtifactIds(lineage: Lineage, artifactId: string): string[] {
  const childrenById = getChildrenById(lineage.artifacts);
  return traceLineage(childrenById.get(artifactId) ?? [], childrenById);
}

function getChildrenById(artifacts: readonly LineageArtifact[]): Map<string, string[]> {
  const childrenById = new Map<string, string[]>();
  artifacts.forEach((artifact) => artifact.parentArtifactIds.forEach((parentId) => {
    childrenById.set(parentId, [...(childrenById.get(parentId) ?? []), artifact.id]);
  }));
  return childrenById;
}

function traceLineage(
  pending: string[],
  adjacentIds: Map<string, string[]>,
  terminalId?: string,
): string[] {
  const visited = new Set<string>();
  const matches: string[] = [];
  let cursor = 0;
  while (cursor < pending.length) {
    const currentId = pending[cursor++];
    if (!currentId || visited.has(currentId)) continue;
    visited.add(currentId);
    matches.push(currentId);
    if (currentId !== terminalId) pending.push(...(adjacentIds.get(currentId) ?? []));
  }
  return matches;
}
