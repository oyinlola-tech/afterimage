import type { ArtifactKind, SourceLineageResponse } from "@afterimage/contracts";

export type Lineage = SourceLineageResponse["data"];
export type LineageArtifact = Lineage["artifacts"][number];
export type LineageKindFilter = "all" | ArtifactKind;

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
