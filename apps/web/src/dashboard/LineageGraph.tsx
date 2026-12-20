import type { SourceLineageResponse } from "@afterimage/contracts";
import { createLineageGraphLayout, getConnectedArtifactIds, type LineageKindFilter } from "./lineageExplorer.utils";

type Lineage = SourceLineageResponse["data"];

export function LineageGraph({
  lineage,
  search,
  kindFilter,
  selectedArtifactId,
  onSelect,
}: {
  lineage: Lineage;
  search: string;
  kindFilter: LineageKindFilter;
  selectedArtifactId: string;
  onSelect: (artifactId: string) => void;
}) {
  const layout = createLineageGraphLayout(lineage);
  const nodeById = new Map(layout.nodes.map((node) => [node.id, node]));
  const relatedIds = selectedArtifactId ? getConnectedArtifactIds(lineage, selectedArtifactId) : new Set<string>();
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const filterActive = normalizedSearch.length > 0 || kindFilter !== "all";
  const matchingIds = new Set(lineage.artifacts.filter((artifact) => {
    const matchesText = `${artifact.kind} ${artifact.locator} ${artifact.id}`.toLocaleLowerCase().includes(normalizedSearch);
    return matchesText && (kindFilter === "all" || artifact.kind === kindFilter);
  }).map(({ id }) => id));
  const positions = new Map(layout.nodes.map((node) => [
    node.id,
    { x: 18 + node.depth * 264, y: 18 + node.row * 106 },
  ]));

  return (
    <section className="console-lineage-graph-section" aria-label="Registered lineage graph">
      <p className="console-muted">Known source and artifact relationships. Search and type filters highlight matches; the graph retains surrounding context.</p>
      <div className="console-lineage-graph-scroll" tabIndex={0} aria-label="Scrollable lineage graph">
        <div className="console-lineage-graph" style={{ width: layout.width, height: layout.height }}>
          <svg className="console-lineage-edges" width={layout.width} height={layout.height} aria-hidden="true">
            {layout.edges.map((edge) => {
              const from = positions.get(edge.from);
              const to = positions.get(edge.to);
              if (!from || !to) return null;
              const startX = from.x + 210;
              const startY = from.y + 41;
              const endX = to.x;
              const endY = to.y + 41;
              const middleX = startX + (endX - startX) / 2;
              const related = relatedIds.has(edge.from) && relatedIds.has(edge.to);
              return <path className={related ? "is-related" : ""} d={`M ${startX} ${startY} C ${middleX} ${startY}, ${middleX} ${endY}, ${endX} ${endY}`} key={edge.id} />;
            })}
          </svg>
          {layout.nodes.map((node) => {
            const position = positions.get(node.id);
            if (!position) return null;
            const source = node.id === lineage.source.id;
            const selected = node.id === selectedArtifactId;
            const match = source || !filterActive || matchingIds.has(node.id);
            const related = relatedIds.has(node.id);
            const parents = node.parentIds.map((parentId) => nodeById.get(parentId)?.label ?? parentId);
            return (
              <button
                aria-pressed={!source && selected}
                className={`console-lineage-graph-node${source ? " is-source" : ""}${selected ? " is-selected" : ""}${related ? " is-related" : ""}${match ? "" : " is-dimmed"}`}
                key={node.id}
                onClick={() => { if (!source) onSelect(node.id); }}
                style={{ left: position.x, top: position.y }}
                type="button"
                disabled={source}
                title={source ? "Registered source" : `${node.kind}: ${node.label}`}
              >
                <span className="console-lineage-node-kind">{node.kind}</span>
                <strong>{node.label}</strong>
                {!source && <small>From: {parents.length ? parents.join(", ") : "no recorded parent"}</small>}
              </button>
            );
          })}
        </div>
      </div>
      <p className="console-lineage-graph-note">Edges show recorded parent references. Unregistered provider copies are not represented.</p>
    </section>
  );
}
