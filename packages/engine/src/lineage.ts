import { LIMITS } from "@afterimage/contracts";
import { LineageDepthExceededError } from "./errors";

export type Artifact = { id: string; parentIds: readonly string[] };
export type LineageTraceRecord = { artifactId: string; depth: number; parentIds: readonly string[] };

export function traceLineage(
  artifacts: readonly Artifact[],
  sourceId: string,
  maxDepth = LIMITS.lineageDepthMax,
): LineageTraceRecord[] {
  const childrenByParent = new Map<string, Artifact[]>();
  for (const artifact of artifacts) {
    for (const parentId of artifact.parentIds) {
      const children = childrenByParent.get(parentId) ?? [];
      children.push(artifact);
      childrenByParent.set(parentId, children);
    }
  }

  const trace: LineageTraceRecord[] = [];
  const visited = new Set([sourceId]);
  const pending = [...(childrenByParent.get(sourceId) ?? [])].map((artifact) => ({ artifact, depth: 1 }));
  for (let cursor = 0; cursor < pending.length; cursor += 1) {
    const current = pending[cursor];
    if (!current || visited.has(current.artifact.id)) continue;
    if (current.depth > maxDepth) throw new LineageDepthExceededError();
    visited.add(current.artifact.id);
    trace.push({ artifactId: current.artifact.id, depth: current.depth, parentIds: current.artifact.parentIds });
    pending.push(...(childrenByParent.get(current.artifact.id) ?? [])
      .map((artifact) => ({ artifact, depth: current.depth + 1 })));
  }
  return trace;
}

export function getDescendantIds(
  artifacts: readonly Artifact[], sourceId: string, maxDepth = LIMITS.lineageDepthMax,
): string[] {
  return traceLineage(artifacts, sourceId, maxDepth).map(({ artifactId }) => artifactId);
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
