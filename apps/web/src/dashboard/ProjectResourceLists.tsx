import type { ConnectorListResponse, SourceListResponse } from "@afterimage/contracts";

type Connector = ConnectorListResponse["data"]["items"][number];
type Source = SourceListResponse["data"]["items"][number];

export function ProjectResourceLists({
  connectors,
  sources,
}: {
  connectors: Connector[];
  sources: Source[];
}) {
  return (
    <div className="console-resource-lists">
      <section aria-labelledby="connector-list-title">
        <div className="console-section-heading">
          <h3 id="connector-list-title">Connector references</h3>
          <span>{connectors.length} shown</span>
        </div>
        {connectors.length ? connectors.map((connector) => (
          <article className="console-record" key={connector.id}>
            <div><strong>{connector.name}</strong><p>{connector.systemKind} · {connector.endpointRef}</p></div>
          </article>
        )) : <p className="console-empty">No connector references registered.</p>}
      </section>
      <section aria-labelledby="source-list-title">
        <div className="console-section-heading">
          <h3 id="source-list-title">Registered sources</h3>
          <span>{sources.length} shown</span>
        </div>
        {sources.length ? sources.map((source) => (
          <article className="console-record" key={source.id}>
            <div><strong>{source.name}</strong><p>{source.externalRef}</p></div>
            <span className="console-status">
              {source.legalHold ? "Legal hold" : source.deletedAt ? "Deleted" : "Active"}
            </span>
          </article>
        )) : <p className="console-empty">No sources registered.</p>}
      </section>
    </div>
  );
}
