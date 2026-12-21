"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { ConnectorListResponse, ProjectListResponse, SourceListResponse } from "@afterimage/contracts";
import { ConnectorCapability, SystemKind } from "@afterimage/contracts";
import { DASHBOARD_PAGE_SIZE } from "../constants";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";

type Project = ProjectListResponse["data"]["items"][number];
type Connectors = ConnectorListResponse["data"];
type Sources = SourceListResponse["data"];

export function useProjectResources({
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
  const [connectors, setConnectors] = useState<Connectors | null>(null);
  const [sources, setSources] = useState<Sources | null>(null);
  const [connectorOffset, setConnectorOffset] = useState(0);
  const [sourceOffset, setSourceOffset] = useState(0);
  const [connectorName, setConnectorName] = useState("");
  const [endpointRef, setEndpointRef] = useState("");
  const [systemKind, setSystemKind] = useState<(typeof SystemKind)[keyof typeof SystemKind]>(SystemKind.ObjectStore);
  const [capabilities, setCapabilities] = useState<ConnectorCapability[]>([ConnectorCapability.Delete]);
  const [sourceName, setSourceName] = useState("");
  const [externalRef, setExternalRef] = useState("");
  const [fingerprintDigest, setFingerprintDigest] = useState("");
  const [connectorId, setConnectorId] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const resourceRequestSequence = useRef(0);

  const loadResources = useCallback(async (
    nextConnectorOffset = connectorOffset,
    nextSourceOffset = sourceOffset,
  ) => {
    if (!projectId) return;
    const requestSequence = ++resourceRequestSequence.current;
    setLoading(true);
    setError("");
    try {
      const client = createDashboardClient(configuration, organizationId);
      const [connectorResponse, sourceResponse] = await Promise.all([
        client.listConnectors({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: nextConnectorOffset }),
        client.listSources({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: nextSourceOffset }),
      ]);
      if (requestSequence !== resourceRequestSequence.current) return;
      setConnectors(connectorResponse.data);
      setSources(sourceResponse.data);
      setConnectorId((current) => connectorResponse.data.items.some(({ id }) => id === current)
        ? current
        : connectorResponse.data.items[0]?.id ?? "");
    } catch (cause) {
      if (requestSequence !== resourceRequestSequence.current) return;
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      setConnectors(null);
      setSources(null);
      setConnectorId("");
    } finally {
      if (requestSequence === resourceRequestSequence.current) setLoading(false);
    }
  }, [configuration, connectorOffset, organizationId, projectId, sourceOffset]);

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
        capabilities,
      });
      setConnectorName("");
      setEndpointRef("");
      setCapabilities([ConnectorCapability.Delete]);
      setConnectorId(response.data.id);
      setNotice("Connector reference registered. No credentials or provider connection were configured.");
      setConnectorOffset(0);
      await loadResources(0, sourceOffset);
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
      setSourceOffset(0);
      await loadResources(connectorOffset, 0);
      onSourceRegistered();
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusy(false);
    }
  }

  async function setSourceLegalHold(sourceId: string, held: boolean) {
    const message = held
      ? "Place this source on legal hold? New deletion requests will be blocked."
      : "Release this source legal hold? New deletion requests may be allowed.";
    if (!window.confirm(message)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await createDashboardClient(configuration, organizationId).setSourceLegalHold({ sourceId, held });
      setNotice(held ? "Legal hold enabled and recorded in the audit history." : "Legal hold released and recorded in the audit history.");
      await loadResources();
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusy(false);
    }
  }

  function selectProject(nextProjectId: string) {
    resourceRequestSequence.current += 1;
    setProjectId(nextProjectId);
    setConnectors(null);
    setSources(null);
    setConnectorOffset(0);
    setSourceOffset(0);
    setConnectorId("");
    setLoading(true);
    setError("");
    setNotice("");
  }

  function toggleCapability(capability: ConnectorCapability, checked: boolean) {
    setCapabilities((current) => checked
      ? [...new Set([...current, capability])]
      : current.filter((item) => item !== capability));
  }

  function selectConnectorPage(offset: number) {
    resourceRequestSequence.current += 1;
    setLoading(true);
    setConnectorOffset(offset);
  }

  function selectSourcePage(offset: number) {
    resourceRequestSequence.current += 1;
    setLoading(true);
    setSourceOffset(offset);
  }

  return {
    projectId,
    connectors,
    sources,
    connectorName,
    endpointRef,
    systemKind,
    capabilities,
    sourceName,
    externalRef,
    fingerprintDigest,
    connectorId,
    loading,
    busy,
    error,
    notice,
    loadResources,
    selectProject,
    selectConnectorPage,
    selectSourcePage,
    createConnector,
    createSource,
    setSourceLegalHold,
    setConnectorId,
    setConnectorName,
    setEndpointRef,
    setSystemKind,
    toggleCapability,
    setSourceName,
    setExternalRef,
    setFingerprintDigest,
  };
}
