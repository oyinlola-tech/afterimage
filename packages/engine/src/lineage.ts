export type Artifact = { id: string; parentId: string | null };

export function getDescendantIds(artifacts: readonly Artifact[], sourceId: string): string[] {
  const childrenByParent = new Map<string, string[]>();
  for (const artifact of artifacts) {
    if (!artifact.parentId) continue;
    const siblings = childrenByParent.get(artifact.parentId) ?? [];
    siblings.push(artifact.id);
    childrenByParent.set(artifact.parentId, siblings);
  }

  const descendants: string[] = [];
  const visited = new Set([sourceId]);
  const pending = [...(childrenByParent.get(sourceId) ?? [])];
  while (pending.length > 0) {
    const current = pending.shift();
    if (!current || visited.has(current)) continue;
    visited.add(current);
    descendants.push(current);
    pending.push(...(childrenByParent.get(current) ?? []));
  }
  return descendants;
}

export function wouldCreateCycle(
  artifacts: readonly Artifact[],
  artifactId: string,
  parentId: string,
): boolean {
  if (artifactId === parentId) return true;
  return getDescendantIds(artifacts, artifactId).includes(parentId);
}
