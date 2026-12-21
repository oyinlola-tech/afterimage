"use client";

import { useEffect, useState } from "react";
import type { DashboardConfiguration } from "../config";
import { loadDashboardConfiguration } from "../config";
import { DASHBOARD_ERROR_MESSAGES } from "../errors";
import type { DashboardIdentity } from "../types";
import { configureDashboardAuth, getDashboardIdentity, signOutDashboardUser } from "../auth";
import { DashboardAuthPanel } from "./DashboardAuthPanel";
import { DashboardWorkspace } from "./DashboardWorkspace";

export function DashboardApp() {
  const [configuration, setConfiguration] = useState<DashboardConfiguration | null>(null);
  const [identity, setIdentity] = useState<DashboardIdentity | null>(null);
  const [ready, setReady] = useState(false);
  const [configurationError, setConfigurationError] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function initialize() {
      try {
        const loadedConfiguration = loadDashboardConfiguration();
        configureDashboardAuth(loadedConfiguration);
        if (!mounted) return;
        setConfiguration(loadedConfiguration);
        try {
          setIdentity(await getDashboardIdentity());
        } catch {
          setIdentity(null);
        }
      } catch {
        if (mounted) setConfigurationError(true);
      } finally {
        if (mounted) setReady(true);
      }
    }
    void initialize();
    return () => { mounted = false; };
  }, []);

  async function signOut() {
    await signOutDashboardUser();
    setIdentity(null);
  }

  if (!ready) return <main className="console-state"><p>Preparing your workspace…</p></main>;
  if (configurationError || !configuration) {
    return (
      <main className="console-state">
        <p className="console-kicker">CONFIGURATION REQUIRED</p>
        <h1>Connect the dashboard</h1>
        <p>{DASHBOARD_ERROR_MESSAGES.Configuration}</p>
      </main>
    );
  }
  if (!identity) {
    return <DashboardAuthPanel onAuthenticated={setIdentity} />;
  }
  return <DashboardWorkspace configuration={configuration} identity={identity} onSignOut={signOut} />;
}
