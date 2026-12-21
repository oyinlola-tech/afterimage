import type { SourceLineageResponse } from "@afterimage/contracts";
import { getDownstreamArtifactIds, getUpstreamArtifactIds } from "./lineageExplorer.utils";

type Lineage = SourceLineageResponse["data"];

export function ArtifactDetails({ artifact, lineage }: { artifact: Lineage["artifacts"][number]; lineage: Lineage }) {
  const upstreamIds = getUpstreamArtifactIds(lineage, artifact.id);
  const downstreamIds = getDownstreamArtifactIds(lineage, artifact.id);
  return (
    <section className="console-lineage-details" aria-labelledby="lineage-details-title">
      <h3 id="lineage-details-title">Selected artifact</h3>
      <p><strong>Type:</strong> {artifact.kind}</p>
      <p><strong>Reference:</strong> {artifact.locator}</p>
      <p><strong>Identifier:</strong> {artifact.id}</p>
      <p><strong>Connector:</strong> {artifact.connectorId}</p>
      <p><strong>Upstream artifacts:</strong> {formatArtifactIds(upstreamIds, lineage)}</p>
      <p><strong>Downstream artifacts:</strong> {formatArtifactIds(downstreamIds, lineage)}</p>
      <time dateTime={artifact.createdAt}>Recorded {new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(artifact.createdAt))}</time>
    </section>
  );
}

function formatArtifactIds(ids: string[], lineage: Lineage): string {
  if (!ids.length) return "None recorded";
  return ids.map((id) => {
    if (id === lineage.source.id) return `Source · ${lineage.source.name}`;
    const artifact = lineage.artifacts.find((item) => item.id === id);
    return artifact ? `${artifact.kind} · ${artifact.locator}` : id;
  }).join(", ");
}
