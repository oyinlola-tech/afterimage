"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type {
  ConnectorListResponse,
  ProjectListResponse,
  SourceListResponse,
} from "@afterimage/contracts";
import { LIMITS, SystemKind, systemKindSchema } from "@afterimage/contracts";
import { DASHBOARD_PAGE_SIZE } from "../constants";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";

type Project = ProjectListResponse["data"]["items"][number];
type Connector = ConnectorListResponse["data"]["items"][number];
type Source = SourceListResponse["data"]["items"][number];
const connectorKinds = Object.values(SystemKind);

export function ProjectResourcesPanel({
  configuration,
  organizationId,
  projects,
  onSourceRegistered,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
  projects: Project[];
  onSourceRegistered: () => void;
}) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [connectors, setConnectors] = useState<Connector[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [connectorName, setConnectorName] = useState("");
  const [endpointRef, setEndpointRef] = useState("");
  const [systemKind, setSystemKind] = useState(SystemKind.ObjectStore);
  const [sourceName, setSourceName] = useState("");
  const [externalRef, setExternalRef] = useState("");
  const [fingerprintDigest, setFingerprintDigest] = useState("");
  const [connectorId, setConnectorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadResources = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError("");
    try {
      const client = createDashboardClient(configuration, organizationId);
      const [connectorResponse, sourceResponse] = await Promise.all([
        client.listConnectors({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: 0 }),
        client.listSources({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: 0 }),
      ]);
      setConnectors(connectorResponse.data.items);
      setSources(sourceResponse.data.items);
      setConnectorId((current) => current || connectorResponse.data.items[0]?.id || "");
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      setConnectors([]);
      setSources([]);
      setConnectorId("");
    } finally {
      setLoading(false);
    }
  }, [configuration, organizationId, projectId]);

  useEffect(() => { void loadResources(); }, [loadResources]);
  useEffect(() => { setConnectorId(""); }, [projectId]);

  async function createConnector(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await createDashboardClient(configuration, organizationId).registerConnector({
        projectId,
        name: connectorName,
        systemKind,
        endpointRef,
      });
      setConnectorName("");
      setEndpointRef("");
      setConnectorId(response.data.id);
      setNotice("Connector reference registered. No credentials or provider connection were configured.");
      await loadResources();
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusy(false);
    }
  }

  async function createSource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createDashboardClient(configuration, organizationId).registerSource({
        projectId,
        connectorId,
        name: sourceName,
        externalRef,
        fingerprintDigest,
      });
      setSourceName("");
      setExternalRef("");
      setFingerprintDigest("");
      setNotice("Source metadata registered. Source contents were not uploaded.");
      await loadResources();
      onSourceRegistered();
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusy(false);
    }
  }

  if (!projects.length) return null;

  return (
    <section className="console-record-section" id="connectors" aria-labelledby="resources-title">
      <div className="console-section-heading">
        <div><p className="console-kicker">CATALOG</p><h2 id="resources-title">Sources and connectors</h2></div>
        <label className="console-lifecycle-project">Project
          <select onChange={(event) => {
            setProjectId(event.target.value);
            setConnectors([]);
            setSources([]);
            setConnectorId("");
            setError("");
            setNotice("");
          }} value={projectId}>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </label>
      </div>
      {notice && <p className="console-message" role="status">{notice}</p>}
      {error && <div className="console-error-state"><p className="console-message is-error" role="alert">{error}</p><button className="console-button" onClick={() => void loadResources()} type="button">Retry loading</button></div>}
      <div className="console-resource-forms">
        <form className="console-resource-form" onSubmit={createConnector}>
          <h3>Register a connector reference</h3>
          <p className="console-muted">This stores metadata only. It does not connect to a provider or store credentials.</p>
          <label>Name<input maxLength={LIMITS.nameMaxLength} onChange={(event) => setConnectorName(event.target.value)} required value={connectorName} /></label>
          <label>System<select onChange={(event) => setSystemKind(systemKindSchema.parse(event.target.value))} value={systemKind}>
            {connectorKinds.map((kind) => <option key={kind} value={kind}>{kind.replaceAll("_", " ")}</option>)}
          </select></label>
          <label>Endpoint reference<input maxLength={LIMITS.externalRefMaxLength} onChange={(event) => setEndpointRef(event.target.value)} required value={endpointRef} /></label>
          <button className="console-button is-primary" disabled={busy} type="submit">Register reference</button>
        </form>
        <form className="console-resource-form" onSubmit={createSource}>
          <h3>Register synthetic source metadata</h3>
          <p className="console-muted">Send a SHA-256 digest and reference only. Do not paste or upload document contents.</p>
          <label>Connector<select disabled={!connectors.length} onChange={(event) => setConnectorId(event.target.value)} required value={connectorId}>
            {connectors.map((connector) => <option key={connector.id} value={connector.id}>{connector.name} · {connector.systemKind}</option>)}
          </select></label>
          <label>Name<input maxLength={LIMITS.nameMaxLength} onChange={(event) => setSourceName(event.target.value)} required value={sourceName} /></label>
          <label>External reference<input maxLength={LIMITS.externalRefMaxLength} onChange={(event) => setExternalRef(event.target.value)} required value={externalRef} /></label>
          <label>SHA-256 digest<input minLength={64} maxLength={64} onChange={(event) => setFingerprintDigest(event.target.value)} pattern="[A-Fa-f0-9]{64}" required value={fingerprintDigest} /></label>
          <button className="console-button is-primary" disabled={busy || !connectorId} type="submit">Register source</button>
        </form>
      </div>
      {loading ? <p className="console-empty" role="status">Loading project resources…</p> : <ResourceLists connectors={connectors} sources={sources} />}
    </section>
  );
}

function ResourceLists({ connectors, sources }: { connectors: Connector[]; sources: Source[] }) {
  return <div className="console-resource-lists">
    <section aria-labelledby="connector-list-title"><div className="console-section-heading"><h3 id="connector-list-title">Connector references</h3><span>{connectors.length} shown</span></div>
      {connectors.length ? connectors.map((connector) => <article className="console-record" key={connector.id}><div><strong>{connector.name}</strong><p>{connector.systemKind} · {connector.endpointRef}</p></div></article>) : <p className="console-empty">No connector references registered.</p>}
    </section>
    <section aria-labelledby="source-list-title"><div className="console-section-heading"><h3 id="source-list-title">Registered sources</h3><span>{sources.length} shown</span></div>
      {sources.length ? sources.map((source) => <article className="console-record" key={source.id}><div><strong>{source.name}</strong><p>{source.externalRef}</p></div><span className="console-status">{source.legalHold ? "Legal hold" : source.deletedAt ? "Deleted" : "Active"}</span></article>) : <p className="console-empty">No sources registered.</p>}
    </section>
  </div>;
}
