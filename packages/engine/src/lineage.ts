import { LIMITS } from "../../contracts/src/constants";
import { LineageDepthExceededError } from "./errors";

export type Artifact = { id: string; parentIds: readonly string[] };

export function getDescendantIds(
  artifacts: readonly Artifact[], sourceId: string, maxDepth = LIMITS.lineageDepthMax,
): string[] {
  const childrenByParent = new Map<string, string[]>();
  for (const artifact of artifacts) {
    for (const parentId of artifact.parentIds) {
      const siblings = childrenByParent.get(parentId) ?? [];
      siblings.push(artifact.id);
      childrenByParent.set(parentId, siblings);
    }
  }

  const descendants: string[] = [];
  const visited = new Set([sourceId]);
  const pending = [...(childrenByParent.get(sourceId) ?? [])].map((id) => ({ id, depth: 1 }));
  let cursor = 0;
  while (cursor < pending.length) {
    const current = pending[cursor++];
    if (!current || visited.has(current.id)) continue;
    if (current.depth > maxDepth) throw new LineageDepthExceededError();
    visited.add(current.id);
    descendants.push(current.id);
    pending.push(...(childrenByParent.get(current.id) ?? []).map((id) => ({ id, depth: current.depth + 1 })));
  }
  return descendants;
}

export function wouldCreateCycle(
  artifacts: readonly Artifact[],
  artifactId: string,
  parentIds: readonly string[],
): boolean {
  if (parentIds.includes(artifactId)) return true;
  const descendants = new Set(getDescendantIds(artifacts, artifactId));
  return parentIds.some((parentId) => descendants.has(parentId));
}

export function getUpstreamIds(
  artifacts: readonly Artifact[], artifactId: string, maxDepth = LIMITS.lineageDepthMax,
): string[] {
  const parentById = new Map(artifacts.map(({ id, parentIds }) => [id, parentIds]));
  const upstream: string[] = [];
  const visited = new Set([artifactId]);
  const pending = [...(parentById.get(artifactId) ?? [])].map((id) => ({ id, depth: 1 }));
  let cursor = 0;
  while (cursor < pending.length) {
    const current = pending[cursor++];
    if (!current || visited.has(current.id)) continue;
    if (current.depth > maxDepth) throw new LineageDepthExceededError();
    visited.add(current.id);
    upstream.push(current.id);
    pending.push(...(parentById.get(current.id) ?? []).map((id) => ({ id, depth: current.depth + 1 })));
  }
  return upstream;
}
