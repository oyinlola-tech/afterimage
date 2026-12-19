export type Tombstone = { fingerprintDigest: string; sourceId: string; deletionId: string };

export function findResurrections(
  tombstones: readonly Tombstone[],
  fingerprintDigests: readonly string[],
): Tombstone[] {
  const byFingerprint = new Map<string, Tombstone[]>();
  for (const tombstone of tombstones) {
    const fingerprintDigest = tombstone.fingerprintDigest.toLowerCase();
    const matches = byFingerprint.get(fingerprintDigest) ?? [];
    matches.push({ ...tombstone, fingerprintDigest });
    byFingerprint.set(fingerprintDigest, matches);
  }
  const seen = new Set<string>();
  const matches: Tombstone[] = [];
  for (const value of fingerprintDigests) {
    const fingerprintDigest = value.toLowerCase();
    const tombstoneMatches = byFingerprint.get(fingerprintDigest);
    if (!tombstoneMatches || seen.has(fingerprintDigest)) continue;
    seen.add(fingerprintDigest);
    matches.push(...tombstoneMatches);
  }
  return matches;
}
