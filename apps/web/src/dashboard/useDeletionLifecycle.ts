"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DeletionListResponse,
  DeletionExecutionStatusResponse,
  ProjectListResponse,
  ResurrectionListResponse,
  ReceiptIntegrityResponse,
  SourceListResponse,
  TombstoneListResponse,
  VerificationRunResponse,
} from "@afterimage/contracts";
import { DASHBOARD_LIFECYCLE_LABELS, DASHBOARD_PAGE_SIZE } from "../constants";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";

type Project = ProjectListResponse["data"]["items"][number];
type Source = SourceListResponse["data"]["items"][number];

export function useDeletionLifecycle({
  configuration,
  organizationId,
  projects,
  sources,
}: {
  configuration: DashboardConfiguration;
  organizationId: string;
  projects: Project[];
  sources: Source[];
}) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const [deletions, setDeletions] = useState<DeletionListResponse["data"] | null>(null);
  const [executionHistory, setExecutionHistory] = useState<Record<string, DeletionExecutionStatusResponse["data"]["items"] | null>>({});
  const [tombstones, setTombstones] = useState<TombstoneListResponse["data"] | null>(null);
  const [resurrections, setResurrections] = useState<ResurrectionListResponse["data"] | null>(null);
  const [verification, setVerification] = useState<VerificationRunResponse["data"] | null>(null);
  const [receipt, setReceipt] = useState<ReceiptIntegrityResponse["data"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const deletionRequestKey = useRef<{ sourceId: string; reason: string; key: string } | null>(null);
  const executionKeys = useRef(new Map<string, string>());

  const loadLifecycle = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError("");
    try {
      const client = createDashboardClient(configuration, organizationId);
      const responses = await Promise.allSettled([
        client.listDeletions({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: 0 }),
        client.listTombstones({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: 0 }),
        client.listResurrections({ projectId, limit: DASHBOARD_PAGE_SIZE, offset: 0 }),
      ]);
      const [deletionResponse, tombstoneResponse, resurrectionResponse] = responses;
      setDeletions(deletionResponse.status === "fulfilled" ? deletionResponse.value.data : null);
      setTombstones(tombstoneResponse.status === "fulfilled" ? tombstoneResponse.value.data : null);
      setResurrections(resurrectionResponse.status === "fulfilled" ? resurrectionResponse.value.data : null);
      setExecutionHistory({});
      const rejected = responses.find((response) => response.status === "rejected");
      if (rejected?.status === "rejected") {
        setError(dashboardRequestError(rejected.reason, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      }
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      setDeletions(null);
      setExecutionHistory({});
      setTombstones(null);
      setResurrections(null);
    } finally {
      setLoading(false);
    }
  }, [configuration, organizationId, projectId]);

  useEffect(() => { void loadLifecycle(); }, [loadLifecycle]);
  useEffect(() => { setVerification(null); setReceipt(null); }, [projectId]);

  function selectProject(nextProjectId: string) {
    setProjectId(nextProjectId);
    setDeletions(null);
    setExecutionHistory({});
    setTombstones(null);
    setResurrections(null);
    setLoading(true);
    setError("");
    setNotice("");
    setReceipt(null);
  }

  async function requestDeletion(sourceId: string, reason: string): Promise<boolean> {
    setBusyId("request");
    setError("");
    setNotice("");
    try {
      const previousKey = deletionRequestKey.current;
      const idempotencyKey = previousKey?.sourceId === sourceId && previousKey.reason === reason
        ? previousKey.key
        : crypto.randomUUID();
      deletionRequestKey.current = { sourceId, reason, key: idempotencyKey };
      const response = await createDashboardClient(configuration, organizationId).requestDeletion({
        sourceId,
        reason,
        idempotencyKey,
      });
      deletionRequestKey.current = null;
      setNotice(`Deletion request ${response.data.id} recorded. It has not been executed yet.`);
      await loadLifecycle();
      return true;
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
      return false;
    } finally {
      setBusyId("");
    }
  }

  async function queueExecution(deletionId: string, scopeKeys?: string[]) {
    const prompt = scopeKeys?.length
      ? `Retry deletion for ${scopeKeys.length} eligible scope(s)? Successful scopes are not included.`
      : "Queue deletion work for every scope in this request? This will send jobs to its configured connectors.";
    if (!window.confirm(prompt)) return;
    setBusyId(deletionId);
    setError("");
    setNotice("");
    try {
      const requestKey = `${deletionId}:${scopeKeys ? [...scopeKeys].sort().join(",") : "all"}`;
      const idempotencyKey = executionKeys.current.get(requestKey) ?? crypto.randomUUID();
      executionKeys.current.set(requestKey, idempotencyKey);
      const response = await createDashboardClient(configuration, organizationId).executeDeletion({
        deletionId,
        idempotencyKey,
        ...(scopeKeys ? { scopeKeys } : {}),
      });
      executionKeys.current.delete(requestKey);
      setNotice(scopeKeys
        ? `Retry queued for ${response.data.jobIds.length} scope(s). Refresh attempts to see worker results.`
        : `Execution queued with ${response.data.jobIds.length} job(s). Refresh attempts to see worker results.`);
      await loadLifecycle();
      await refreshExecutionHistory(deletionId);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusyId("");
    }
  }

  async function refreshExecutionHistory(deletionId: string) {
    setBusyId(deletionId);
    setError("");
    try {
      const response = await createDashboardClient(configuration, organizationId)
        .getDeletionExecution({ deletionId });
      setExecutionHistory((current) => ({ ...current, [deletionId]: response.data.items }));
    } catch (cause) {
      setExecutionHistory((current) => ({ ...current, [deletionId]: null }));
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
    } finally {
      setBusyId("");
    }
  }

  async function runVerification(deletionId: string) {
    setBusyId(deletionId);
    setError("");
    setNotice("");
    setVerification(null);
    try {
      const response = await createDashboardClient(configuration, organizationId).runVerification({ deletionId });
      setVerification(response.data);
      const status = DASHBOARD_LIFECYCLE_LABELS[response.data.status] ?? response.data.status;
      setNotice(`Verification ${status}: ${response.data.checks.length} check(s) recorded. The result covers configured probes only.`);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusyId("");
    }
  }

  async function issueReceipt(deletionId: string) {
    setBusyId(deletionId);
    setError("");
    setNotice("");
    try {
      const response = await createDashboardClient(configuration, organizationId).issueReceipt({ deletionId });
      setReceipt(response.data);
      setNotice(`Receipt ${response.data.receipt.id} ${response.data.signatureValid && response.data.digestValid ? "issued and integrity verified" : "issued with an integrity verification failure"}.`);
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusyId("");
    }
  }

  return {
    projectId, selectProject, deletions, executionHistory, tombstones, resurrections, verification,
    loading, busyId, error, notice, loadLifecycle, requestDeletion, queueExecution,
    runVerification, issueReceipt, refreshExecutionHistory, receipt,
  };
}
