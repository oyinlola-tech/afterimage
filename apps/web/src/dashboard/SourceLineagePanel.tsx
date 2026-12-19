"use client";

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type {
  ConnectorListResponse,
  ProjectListResponse,
  SourceListResponse,
  SourceLineageResponse,
} from "@afterimage/contracts";
import { ArtifactKind, LIMITS, artifactKindSchema } from "@afterimage/contracts";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";

type Project = ProjectListResponse["data"]["items"][number];
type Connector = ConnectorListResponse["data"]["items"][number];
type Source = SourceListResponse["data"]["items"][number];
type Lineage = SourceLineageResponse["data"];
const artifactKinds = Object.values(ArtifactKind).filter((kind) => kind !== ArtifactKind.SourceDocument);

export function SourceLineagePanel({
  configuration,
  organizationId,
  projectId,
  sources,
  connectors,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
  projectId: Project["id"];
  sources: Source[];
  connectors: Connector[];
}) {
  const projectSources = sources.filter((source) => source.projectId === projectId);
  const projectConnectors = connectors.filter((connector) => connector.projectId === projectId);
  const [sourceId, setSourceId] = useState(projectSources[0]?.id ?? "");
  const [lineage, setLineage] = useState<Lineage | null>(null);
  const [connectorId, setConnectorId] = useState("");
  const [kind, setKind] = useState<(typeof ArtifactKind)[keyof typeof ArtifactKind]>(ArtifactKind.Chunk);
  const [locator, setLocator] = useState("");
  const [parentArtifactIds, setParentArtifactIds] = useState<string[]>([]);
  const [parentWarning, setParentWarning] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const source = projectSources.find((item) => item.id === sourceId);

  const loadLineage = useCallback(async () => {
    if (!sourceId) return;
    setLoading(true);
    setError("");
    try {
      const response = await createDashboardClient(configuration, organizationId).getSourceLineage({ sourceId });
      setLineage(response.data);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      setLineage(null);
    } finally {
      setLoading(false);
    }
  }, [configuration, organizationId, sourceId]);

  useEffect(() => { void loadLineage(); }, [loadLineage]);
  useEffect(() => {
    const firstProjectSource = sources.find((item) => item.projectId === projectId);
    setSourceId((current) =>
      sources.some((item) => item.projectId === projectId && item.id === current)
        ? current
        : firstProjectSource?.id ?? "",
    );
    setConnectorId(source?.connectorId ?? connectors.find((item) => item.projectId === projectId)?.id ?? "");
    setParentArtifactIds([]);
    setParentWarning("");
  }, [projectId, source?.connectorId, sources, connectors]);

  async function recordArtifact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!source) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const response = await createDashboardClient(configuration, organizationId).recordArtifact({
        projectId,
        sourceId,
        connectorId,
        kind,
        locator,
        parentArtifactIds,
      });
      setLocator("");
      setParentArtifactIds([]);
      setParentWarning("");
      setNotice(`Recorded ${response.data.kind} artifact ${response.data.id}.`);
      await loadLineage();
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusy(false);
    }
  }

  function selectParents(event: ChangeEvent<HTMLSelectElement>) {
    const selectedIds = Array.from(event.currentTarget.selectedOptions, (option) => option.value);
    setParentArtifactIds(selectedIds.slice(0, LIMITS.lineageParentsMax));
    setParentWarning(selectedIds.length > LIMITS.lineageParentsMax
      ? `Select no more than ${LIMITS.lineageParentsMax} parents.`
      : "");
  }

  return (
    <section className="console-record-section" aria-labelledby="lineage-title">
      <div className="console-section-heading">
        <div><p className="console-kicker">LINEAGE</p><h2 id="lineage-title">Known data path</h2></div>
        <label className="console-lifecycle-project">Source
          <select onChange={(event) => {
            setSourceId(event.target.value);
            setLineage(null);
            setNotice("");
          }} value={sourceId}>
            {projectSources.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
      </div>
      <p className="console-muted">These edges are registered by your team. Afterimage does not discover downstream copies automatically.</p>
      {!projectSources.length && <p className="console-empty">Register a source before recording its lineage.</p>}
      {notice && <p className="console-message" role="status">{notice}</p>}
      {error && <div className="console-error-state"><p className="console-message is-error" role="alert">{error}</p><button className="console-button" onClick={() => void loadLineage()} type="button">Retry loading</button></div>}
      <form className="console-lineage-form" onSubmit={recordArtifact}>
        <label>Artifact type<select onChange={(event) => setKind(artifactKindSchema.parse(event.target.value))} value={kind}>
          {artifactKinds.map((artifactKind) => <option key={artifactKind} value={artifactKind}>{artifactKind.replaceAll("_", " ")}</option>)}
        </select></label>
        <label>Owning connector<select disabled={!projectConnectors.length} onChange={(event) => setConnectorId(event.target.value)} required value={connectorId}>
          {projectConnectors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Artifact reference<input maxLength={LIMITS.externalRefMaxLength} onChange={(event) => setLocator(event.target.value)} required value={locator} /></label>
        {lineage?.artifacts.length ? <label>Parent artifacts<select multiple onChange={selectParents} size={5} value={parentArtifactIds}>
          {lineage.artifacts.map((artifact) => <option key={artifact.id} value={artifact.id}>{artifact.kind} · {artifact.locator}</option>)}
        </select><span className="console-muted">Use Ctrl or Command to select more than one parent.</span></label> : null}
        {parentWarning && <p className="console-message is-error" role="alert">{parentWarning}</p>}
        <button className="console-button is-primary" disabled={busy || !sourceId || !connectorId || Boolean(source?.deletedAt)} type="submit">{busy ? "Recording…" : "Record artifact"}</button>
      </form>
      {loading ? <p className="console-empty" role="status">Loading known lineage…</p> : lineage ? <LineageList lineage={lineage} /> : !error ? <p className="console-empty">Register a source to inspect its known lineage.</p> : null}
    </section>
  );
}

function LineageList({ lineage }: { lineage: Lineage }) {
  return <div className="console-record-list">
    <article className="console-record"><div><strong>Source · {lineage.source.name}</strong><p>{lineage.source.externalRef}</p></div></article>
    {lineage.artifacts.length ? lineage.artifacts.map((artifact) => <article className="console-record" key={artifact.id}>
      <div>
        <strong>{artifact.kind} · {artifact.locator}</strong>
        <p>Parents: {formatParents(artifact.parentArtifactIds, lineage)}</p>
        <p>Connector {artifact.connectorId}</p>
      </div>
      <time dateTime={artifact.createdAt}>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(artifact.createdAt))}</time>
    </article>) : <p className="console-empty">No derived artifacts have been recorded for this source.</p>}
  </div>;
}

function formatParents(parentIds: string[], lineage: Lineage): string {
  if (!parentIds.length) return "source";
  return parentIds.map((parentId) => {
    if (parentId === lineage.source.id) return "source";
    const parent = lineage.artifacts.find((artifact) => artifact.id === parentId);
    return parent ? `${parent.kind} (${parent.id})` : parentId;
  }).join(", ");
}
