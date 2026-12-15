export type Tombstone = { fingerprintDigest: string; sourceId: string; deletionId: string };

export function findResurrections(
  tombstones: readonly Tombstone[],
  fingerprintDigests: readonly string[],
): Tombstone[] {
  const byFingerprint = new Map<string, Tombstone[]>();
  for (const tombstone of tombstones) {
    const matches = byFingerprint.get(tombstone.fingerprintDigest) ?? [];
    matches.push(tombstone);
    byFingerprint.set(tombstone.fingerprintDigest, matches);
  }
  const seen = new Set<string>();
  const matches: Tombstone[] = [];
  for (const fingerprintDigest of fingerprintDigests) {
    const tombstoneMatches = byFingerprint.get(fingerprintDigest);
    if (!tombstoneMatches || seen.has(fingerprintDigest)) continue;
    seen.add(fingerprintDigest);
    matches.push(...tombstoneMatches);
  }
  return matches;
}
