"use client";

import type { ProjectListResponse } from "@afterimage/contracts";
import type { DashboardConfiguration } from "../config";
import { ProjectResourceForms } from "./ProjectResourceForms";
import { ProjectResourceLists } from "./ProjectResourceLists";
import { SourceLineagePanel } from "./SourceLineagePanel";
import { useProjectResources } from "./useProjectResources";

type Project = ProjectListResponse["data"]["items"][number];

export function ProjectResourcesPanel({
  configuration,
  organizationId,
  projects,
  canManageSourceHolds,
  onSourceRegistered,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
  projects: Project[];
  canManageSourceHolds: boolean;
  onSourceRegistered: () => void;
}) {
  const resources = useProjectResources({ configuration, organizationId, projects, onSourceRegistered });
  if (!projects.length) return null;

  return (
    <section className="console-record-section" id="connectors" aria-labelledby="resources-title">
      <div className="console-section-heading">
        <div><p className="console-kicker">CATALOG</p><h2 id="resources-title">Sources and connectors</h2></div>
        <label className="console-lifecycle-project">Project
          <select disabled={resources.busy} onChange={(event) => resources.selectProject(event.target.value)} value={resources.projectId}>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </label>
      </div>
      {resources.notice && <p className="console-message" role="status">{resources.notice}</p>}
      {resources.error && <div className="console-error-state">
        <p className="console-message is-error" role="alert">{resources.error}</p>
        <button className="console-button" onClick={() => void resources.loadResources()} type="button">Retry loading</button>
      </div>}
      <ProjectResourceForms
        connectors={resources.connectors?.items ?? []}
        connectorId={resources.connectorId}
        connectorName={resources.connectorName}
        endpointRef={resources.endpointRef}
        systemKind={resources.systemKind}
        capabilities={resources.capabilities}
        sourceName={resources.sourceName}
        externalRef={resources.externalRef}
        fingerprintDigest={resources.fingerprintDigest}
        busy={resources.busy}
        onConnectorIdChange={resources.setConnectorId}
        onConnectorNameChange={resources.setConnectorName}
        onEndpointRefChange={resources.setEndpointRef}
        onSystemKindChange={resources.setSystemKind}
        onCapabilityToggle={resources.toggleCapability}
        onSourceNameChange={resources.setSourceName}
        onExternalRefChange={resources.setExternalRef}
        onFingerprintDigestChange={resources.setFingerprintDigest}
        onCreateConnector={resources.createConnector}
        onCreateSource={resources.createSource}
      />
      {resources.loading ? <p className="console-empty" role="status">Loading project resources…</p> : resources.connectors && resources.sources ? (
        <ProjectResourceLists
          connectors={resources.connectors}
          sources={resources.sources}
          onConnectorPageChange={resources.selectConnectorPage}
          onSourcePageChange={resources.selectSourcePage}
          onSetSourceLegalHold={(sourceId, held) => void resources.setSourceLegalHold(sourceId, held)}
          busy={resources.busy}
          canManageSourceHolds={canManageSourceHolds}
        />
      ) : null}
      {!resources.loading && <SourceLineagePanel
        configuration={configuration}
        key={`lineage-${resources.projectId}`}
        organizationId={organizationId}
        projectId={resources.projectId}
        sources={resources.sources?.items ?? []}
        connectors={resources.connectors?.items ?? []}
      />}
    </section>
  );
}
