"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type {
  AuditEventListResponse,
  ProjectListResponse,
  SourceListResponse,
} from "@afterimage/contracts";
import { DASHBOARD_ACTIVITY_PAGE_SIZE, DASHBOARD_PAGE_SIZE } from "../constants";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";
import { DeletionLifecyclePanel } from "./DeletionLifecyclePanel";
import { ProjectResourcesPanel } from "./ProjectResourcesPanel";

type Projects = ProjectListResponse["data"];
type Sources = SourceListResponse["data"];
type Activity = AuditEventListResponse["data"];

export function WorkspaceOverview({
  configuration,
  organizationId,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
}) {
  const [projects, setProjects] = useState<Projects | null>(null);
  const [sources, setSources] = useState<Sources | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [projectOffset, setProjectOffset] = useState(0);
  const [sourceOffset, setSourceOffset] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [notice, setNotice] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    setError("");
    const client = createDashboardClient(configuration, organizationId);
    try {
      const [projectResponse, sourceResponse, activityResponse] = await Promise.all([
        client.listProjects({ limit: DASHBOARD_PAGE_SIZE, offset: projectOffset }),
        client.listSources({ limit: DASHBOARD_PAGE_SIZE, offset: sourceOffset }),
        client.listAuditEvents({ limit: DASHBOARD_ACTIVITY_PAGE_SIZE, offset: 0 }),
      ]);
      setProjects(projectResponse.data);
      setSources(sourceResponse.data);
      setActivity(activityResponse.data);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      setProjects(null);
      setSources(null);
      setActivity(null);
    } finally {
      setLoading(false);
    }
  }, [configuration, organizationId, projectOffset, sourceOffset]);

  useEffect(() => { void loadWorkspace(); }, [loadWorkspace, refreshKey]);

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreatingProject(true);
    setError("");
    setNotice("");
    try {
      await createDashboardClient(configuration, organizationId).createProject({
        name: projectName,
        description: projectDescription,
      });
      setProjectName("");
      setProjectDescription("");
      setNotice("Project created.");
      if (projectOffset === 0) setRefreshKey((current) => current + 1);
      else setProjectOffset(0);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setCreatingProject(false);
    }
  }

  if (loading) return <div className="console-empty" role="status">Loading records…</div>;
  if (error) {
    return (
      <div className="console-error-state">
        <p className="console-message is-error" role="alert">{error}</p>
        <button className="console-button" onClick={() => void loadWorkspace()} type="button">Retry loading</button>
      </div>
    );
  }

  return (
    <div className="console-overview">
      {notice && <p className="console-message" role="status">{notice}</p>}
      <div className="console-stats" aria-label="Workspace totals">
        <article><span>Projects</span><strong>{projects?.total ?? "—"}</strong><small>Registered in this organization</small></article>
        <article><span>Sources</span><strong>{sources?.total ?? "—"}</strong><small>Source records returned by the API</small></article>
        <article><span>Audit events</span><strong>{activity?.total ?? "—"}</strong><small>Recorded across this organization</small></article>
      </div>
      <form className="console-project-form" onSubmit={createProject}>
        <div>
          <p className="console-kicker">PROJECTS</p>
          <h2>Add a project</h2>
        </div>
        <label>
          Name
          <input maxLength={120} onChange={(event) => setProjectName(event.target.value)} required value={projectName} />
        </label>
        <label>
          Description
          <input maxLength={500} onChange={(event) => setProjectDescription(event.target.value)} value={projectDescription} />
        </label>
        <button className="console-button is-primary" disabled={creatingProject} type="submit">
          {creatingProject ? "Saving…" : "Create project"}
        </button>
      </form>
      <section className="console-record-section" id="projects">
        <div className="console-section-heading"><h2>Projects</h2><span>{projects ? `${projects.total} total` : "Unavailable"}</span></div>
        {projects?.items.length ? (
          <div className="console-record-list">
            {projects.items.map((project) => (
              <article className="console-record" key={project.id}>
                <div><strong>{project.name}</strong><p>{project.description || "No description provided"}</p></div>
                <time dateTime={project.createdAt}>{formatDate(project.createdAt)}</time>
              </article>
            ))}
          </div>
        ) : <p className="console-empty">No projects have been registered yet.</p>}
        {projects && <Pagination offset={projectOffset} total={projects.total} onChange={setProjectOffset} />}
      </section>
      <section className="console-record-section" id="sources">
        <div className="console-section-heading"><h2>Sources</h2><span>{sources ? `${sources.total} total` : "Unavailable"}</span></div>
        {sources?.items.length ? (
          <div className="console-record-list">
            {sources.items.map((source) => (
              <article className="console-record" key={source.id}>
                <div><strong>{source.name}</strong><p>{source.externalRef}</p></div>
                <span className="console-status">{source.legalHold ? "Legal hold" : source.deletedAt ? "Deleted" : "Active"}</span>
              </article>
            ))}
          </div>
        ) : <p className="console-empty">No source records have been registered yet.</p>}
        {sources && <Pagination offset={sourceOffset} total={sources.total} onChange={setSourceOffset} />}
      </section>
      {projects?.items.length ? <ProjectResourcesPanel
        configuration={configuration}
        key={`resources-${organizationId}-${projects.items[0].id}`}
        organizationId={organizationId}
        projects={projects.items}
        onSourceRegistered={() => setRefreshKey((current) => current + 1)}
      /> : null}
      <section className="console-record-section" id="activity">
        <div className="console-section-heading"><h2>Recent audit activity</h2><span>{activity ? `${activity.total} total` : "Unavailable"}</span></div>
        {activity?.items.length ? (
          <div className="console-record-list">
            {activity.items.map((event) => (
              <article className="console-record" key={event.id}>
                <div><strong>{event.action.replaceAll(".", " · ").replaceAll("_", " ")}</strong><p>Request {event.requestId}</p></div>
                <time dateTime={event.occurredAt}>{formatDate(event.occurredAt)}</time>
              </article>
            ))}
          </div>
        ) : <p className="console-empty">No audit events have been recorded yet.</p>}
      </section>
      {projects?.items.length ? <DeletionLifecyclePanel
        configuration={configuration}
        key={`lifecycle-${organizationId}-${projects.items[0].id}`}
        organizationId={organizationId}
        projects={projects.items}
        sources={sources?.items ?? []}
      /> : null}
    </div>
  );
}

function Pagination({ offset, total, onChange }: { offset: number; total: number; onChange: (offset: number) => void }) {
  return (
    <nav className="console-pagination" aria-label="List pages">
      <button className="console-button is-quiet" disabled={offset === 0} onClick={() => onChange(Math.max(0, offset - DASHBOARD_PAGE_SIZE))} type="button">Previous</button>
      <span>{Math.min(offset + 1, total)}–{Math.min(offset + DASHBOARD_PAGE_SIZE, total)} of {total}</span>
      <button className="console-button is-quiet" disabled={offset + DASHBOARD_PAGE_SIZE >= total} onClick={() => onChange(offset + DASHBOARD_PAGE_SIZE)} type="button">Next</button>
    </nav>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}
