"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Role, type OrganizationListResponse } from "@afterimage/contracts";
import type { DashboardConfiguration } from "../config";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import { createDashboardClient } from "../auth";
import type { DashboardIdentity } from "../types";
import { WorkspaceOverview } from "./WorkspaceOverview";

type Organization = OrganizationListResponse["data"]["items"][number];

export function DashboardWorkspace({
  configuration,
  identity,
  onSignOut,
}: {
  configuration: DashboardConfiguration;
  identity: DashboardIdentity;
  onSignOut: () => Promise<void>;
}) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [organizationId, setOrganizationId] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadOrganizations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await createDashboardClient(configuration).listOrganizations();
      setOrganizations(response.data.items);
      setOrganizationId((selected) => selected || response.data.items[0]?.id || "");
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.OrganizationLoad));
    } finally {
      setLoading(false);
    }
  }, [configuration]);

  useEffect(() => { void loadOrganizations(); }, [loadOrganizations]);

  async function signOut() {
    try {
      await onSignOut();
    } catch {
      setError(DASHBOARD_ERROR_MESSAGES.SignOut);
    }
  }

  async function createOrganization(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await createDashboardClient(configuration).createOrganization({ name: organizationName });
      setOrganizations((current) => [...current, response.data]);
      setOrganizationId(response.data.id);
      setOrganizationName("");
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusy(false);
    }
  }

  const selectedOrganization = organizations.find(({ id }) => id === organizationId);
  const canManageSourceHolds = selectedOrganization?.role === Role.Owner || selectedOrganization?.role === Role.Admin;

  return (
    <main className="console-shell">
      <header className="console-header">
        <a className="console-brand" href="/">Afterimage<span>workspace</span></a>
        <div className="console-account">
          <span>{identity.email ?? identity.username}</span>
          <button className="console-button is-quiet" onClick={() => void signOut()} type="button">Sign out</button>
        </div>
      </header>
      <div className="console-layout">
        <aside className="console-sidebar">
          <p className="console-kicker">WORKSPACE</p>
          <a className="console-nav is-active" href="#overview">Overview</a>
          <a className="console-nav" href="#projects">Projects</a>
          <a className="console-nav" href="#sources">Sources</a>
          <a className="console-nav" href="#connectors">Connectors</a>
          <a className="console-nav" href="#deletions">Deletion lifecycle</a>
          <a className="console-nav" href="#activity">Audit activity</a>
          <p className="console-sidebar-note">Execution and verification depend on the connectors configured for each project.</p>
        </aside>
        <section className="console-main" id="overview">
          <div className="console-page-heading">
            <div>
              <p className="console-kicker">DATA LIFECYCLE</p>
              <h1>Overview</h1>
            </div>
            {organizations.length > 0 && (
              <label className="console-org-picker">
                Organization
                <select onChange={(event) => setOrganizationId(event.target.value)} value={organizationId}>
                  {organizations.map((organization) => (
                    <option key={organization.id} value={organization.id}>{organization.name}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {error && <p className="console-message is-error" role="alert">{error}</p>}
          {loading ? (
            <div className="console-empty">Loading organizations…</div>
          ) : error ? (
            <button className="console-button" onClick={() => void loadOrganizations()} type="button">Try again</button>
          ) : organizations.length === 0 ? (
            <form className="console-create-org" onSubmit={createOrganization}>
              <h2>Create your first organization</h2>
              <p className="console-muted">Organizations keep projects and lifecycle records scoped to your team.</p>
              <label>
                Organization name
                <input maxLength={120} onChange={(event) => setOrganizationName(event.target.value)} required value={organizationName} />
              </label>
              <button className="console-button is-primary" disabled={busy} type="submit">
                {busy ? "Creating…" : "Create organization"}
              </button>
            </form>
          ) : organizationId ? (
            <WorkspaceOverview
              canManageSourceHolds={canManageSourceHolds}
              configuration={configuration}
              key={organizationId}
              organizationId={organizationId}
            />
          ) : (
            <div className="console-empty">Select an organization to load its records.</div>
          )}
        </section>
      </div>
    </main>
  );
}
