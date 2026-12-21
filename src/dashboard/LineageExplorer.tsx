import type { SourceLineageResponse } from "@afterimage/contracts";
import { ArtifactKind } from "@afterimage/contracts";
import { ArtifactDetails } from "./ArtifactDetails";
import { getConnectedArtifactIds, type LineageKindFilter } from "./lineageExplorer.utils";
import { LineageGraph } from "./LineageGraph";

type Lineage = SourceLineageResponse["data"];
const artifactKinds = Object.values(ArtifactKind).filter((kind) => kind !== ArtifactKind.SourceDocument);

export function LineageExplorer({
  lineage, artifacts, selectedArtifact, search, kindFilter, onSearch, onKindFilter, onSelect,
}: {
  lineage: Lineage;
  artifacts: Lineage["artifacts"];
  selectedArtifact: Lineage["artifacts"][number] | null;
  search: string;
  kindFilter: LineageKindFilter;
  onSearch: (value: string) => void;
  onKindFilter: (value: string) => void;
  onSelect: (value: string) => void;
}) {
  const artifactById = new Map(lineage.artifacts.map((artifact) => [artifact.id, artifact]));
  const highlightedIds = selectedArtifact ? getConnectedArtifactIds(lineage, selectedArtifact.id) : new Set<string>();

  return (
    <div className="console-lineage-explorer">
      <div className="console-lineage-filters">
        <label>Search known artifacts<input onChange={(event) => onSearch(event.target.value)} value={search} /></label>
        <label>Artifact type<select onChange={(event) => onKindFilter(event.target.value)} value={kindFilter}>
          <option value="all">All recorded types</option>
          {artifactKinds.map((artifactKind) => <option key={artifactKind} value={artifactKind}>{artifactKind.replaceAll("_", " ")}</option>)}
        </select></label>
      </div>
      <LineageGraph
        lineage={lineage}
        search={search}
        kindFilter={kindFilter}
        selectedArtifactId={selectedArtifact?.id ?? ""}
        onSelect={onSelect}
      />
      {artifacts.length ? (
        <ul className="console-lineage-nodes" aria-label="Registered source lineage">
          <li className="console-lineage-node is-source">
            <span className="console-lineage-node-kind">Source</span>
            <strong>{lineage.source.name}</strong>
            <small>{lineage.source.externalRef}</small>
          </li>
          {artifacts.map((artifact) => {
            const parents = artifact.parentArtifactIds.map((parentId) =>
              parentId === lineage.source.id ? lineage.source.name : artifactById.get(parentId)?.locator ?? parentId,
            );
            return (
              <li className={`console-lineage-node${highlightedIds.has(artifact.id) ? " is-related" : ""}${selectedArtifact?.id === artifact.id ? " is-selected" : ""}`} key={artifact.id}>
                <button aria-pressed={selectedArtifact?.id === artifact.id} onClick={() => onSelect(artifact.id)} type="button">
                  <span className="console-lineage-node-kind">{artifact.kind.replaceAll("_", " ")}</span>
                  <strong>{artifact.locator}</strong>
                  <small>Derived from: {parents.length ? parents.join(", ") : "source"}</small>
                </button>
              </li>
            );
          })}
        </ul>
      ) : <p className="console-empty">{lineage.artifacts.length ? "No artifacts match these filters." : "No derived artifacts have been recorded for this source."}</p>}
      {selectedArtifact && <ArtifactDetails artifact={selectedArtifact} lineage={lineage} />}
    </div>
  );
}
