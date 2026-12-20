import type { ConnectorListResponse, SourceListResponse } from "@afterimage/contracts";
import { RecordPagination } from "./RecordPagination";

type Connectors = ConnectorListResponse["data"];
type Sources = SourceListResponse["data"];

export function ProjectResourceLists({
  connectors,
  sources,
  onConnectorPageChange,
  onSourcePageChange,
}: {
  connectors: Connectors;
  sources: Sources;
  onConnectorPageChange: (offset: number) => void;
  onSourcePageChange: (offset: number) => void;
}) {
  return (
    <div className="console-resource-lists">
      <section aria-labelledby="connector-list-title">
        <div className="console-section-heading">
          <h3 id="connector-list-title">Connector references</h3>
          <span>{connectors.total} total</span>
        </div>
        {connectors.items.length ? connectors.items.map((connector) => (
          <article className="console-record" key={connector.id}>
            <div><strong>{connector.name}</strong><p>{connector.systemKind} · {connector.endpointRef}</p></div>
          </article>
        )) : <p className="console-empty">No connector references registered.</p>}
        <RecordPagination
          label="Connector references"
          limit={connectors.limit}
          offset={connectors.offset}
          onChange={onConnectorPageChange}
          total={connectors.total}
        />
      </section>
      <section aria-labelledby="source-list-title">
        <div className="console-section-heading">
          <h3 id="source-list-title">Registered sources</h3>
          <span>{sources.total} total</span>
        </div>
        {sources.items.length ? sources.items.map((source) => (
          <article className="console-record" key={source.id}>
            <div><strong>{source.name}</strong><p>{source.externalRef}</p></div>
            <span className="console-status">
              {source.legalHold ? "Legal hold" : source.deletedAt ? "Deleted" : "Active"}
            </span>
          </article>
        )) : <p className="console-empty">No sources registered.</p>}
        <RecordPagination
          label="Registered sources"
          limit={sources.limit}
          offset={sources.offset}
          onChange={onSourcePageChange}
          total={sources.total}
        />
      </section>
    </div>
  );
}
