"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  DeletionListResponse,
  DeletionExecutionStatusResponse,
  ProjectListResponse,
  ResurrectionListResponse,
  ResolveResurrectionInput,
  SourceListResponse,
  TombstoneListResponse,
  VerificationRunListResponse,
} from "@afterimage/contracts";
import { DASHBOARD_LIFECYCLE_LABELS, DASHBOARD_PAGE_SIZE } from "../constants";
import { DASHBOARD_ERROR_MESSAGES, dashboardRequestError } from "../errors";
import type { DashboardConfiguration } from "../config";
import { createDashboardClient } from "../auth";
import { loadLifecyclePages } from "./lifecyclePages";
import { useReceiptLifecycle } from "./useReceiptLifecycle";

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
  const [verificationRuns, setVerificationRuns] = useState<VerificationRunListResponse["data"] | null>(null);
  const [deletionOffset, setDeletionOffset] = useState(0);
  const [tombstoneOffset, setTombstoneOffset] = useState(0);
  const [resurrectionOffset, setResurrectionOffset] = useState(0);
  const [verificationOffset, setVerificationOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const deletionRequestKey = useRef<{ sourceId: string; reason: string; key: string } | null>(null);
  const executionKeys = useRef(new Map<string, string>());
  const requestSequence = useRef(0);
  const { receipt, issueReceipt } = useReceiptLifecycle({
    configuration,
    organizationId,
    projectId,
    setBusyId,
    setError,
    setNotice,
  });

  const loadLifecycle = useCallback(async (offsets?: {
    deletion?: number;
    tombstone?: number;
    resurrection?: number;
    verification?: number;
  }) => {
    if (!projectId) return;
    const sequence = ++requestSequence.current;
    const nextDeletionOffset = offsets?.deletion ?? deletionOffset;
    const nextTombstoneOffset = offsets?.tombstone ?? tombstoneOffset;
    const nextResurrectionOffset = offsets?.resurrection ?? resurrectionOffset;
    const nextVerificationOffset = offsets?.verification ?? verificationOffset;
    setLoading(true);
    setError("");
    try {
      const client = createDashboardClient(configuration, organizationId);
      const responses = await loadLifecyclePages({
        client,
        projectId,
        limit: DASHBOARD_PAGE_SIZE,
        offsets: {
          deletion: nextDeletionOffset,
          tombstone: nextTombstoneOffset,
          resurrection: nextResurrectionOffset,
          verification: nextVerificationOffset,
        },
      });
      if (sequence !== requestSequence.current) return;
      const [deletionResponse, tombstoneResponse, resurrectionResponse, verificationResponse] = responses;
      setDeletions(deletionResponse.status === "fulfilled" ? deletionResponse.value.data : null);
      setTombstones(tombstoneResponse.status === "fulfilled" ? tombstoneResponse.value.data : null);
      setResurrections(resurrectionResponse.status === "fulfilled" ? resurrectionResponse.value.data : null);
      setVerificationRuns(verificationResponse.status === "fulfilled" ? verificationResponse.value.data : null);
      setExecutionHistory({});
      const rejected = responses.find((response) => response.status === "rejected");
      if (rejected?.status === "rejected") {
        setError(dashboardRequestError(rejected.reason, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      }
    } catch (cause) {
      if (sequence !== requestSequence.current) return;
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.WorkspaceLoad));
      setDeletions(null);
      setExecutionHistory({});
      setTombstones(null);
      setResurrections(null);
      setVerificationRuns(null);
    } finally {
      if (sequence === requestSequence.current) setLoading(false);
    }
  }, [configuration, deletionOffset, organizationId, projectId, resurrectionOffset, tombstoneOffset, verificationOffset]);

  useEffect(() => { void loadLifecycle(); }, [loadLifecycle]);
  function selectProject(nextProjectId: string) {
    requestSequence.current += 1;
    setProjectId(nextProjectId);
    setDeletions(null);
    setExecutionHistory({});
    setTombstones(null);
    setResurrections(null);
    setVerificationRuns(null);
    setDeletionOffset(0);
    setTombstoneOffset(0);
    setResurrectionOffset(0);
    setVerificationOffset(0);
    setLoading(true);
    setError("");
    setNotice("");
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
      setDeletionOffset(0);
      await loadLifecycle({ deletion: 0 });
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
    try {
      const response = await createDashboardClient(configuration, organizationId).runVerification({ deletionId });
      const status = DASHBOARD_LIFECYCLE_LABELS[response.data.status] ?? response.data.status;
      setNotice(`Verification ${status}: ${response.data.checks.length} check(s) recorded. The result covers configured probes only.`);
      setVerificationOffset(0);
      await loadLifecycle({ verification: 0 });
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusyId("");
    }
  }

  async function resolveResurrection(input: ResolveResurrectionInput) {
    setBusyId(input.eventId);
    setError("");
    setNotice("");
    try {
      await createDashboardClient(configuration, organizationId).resolveResurrection(input);
      setNotice("Operator classification recorded.");
      await loadLifecycle();
    } catch (cause) {
      setError(dashboardRequestError(cause, DASHBOARD_ERROR_MESSAGES.RequestFailed));
    } finally {
      setBusyId("");
    }
  }

  return {
    projectId, selectProject, deletions, executionHistory, tombstones, resurrections,
    deletionOffset, setDeletionOffset, tombstoneOffset, setTombstoneOffset,
    resurrectionOffset, setResurrectionOffset,
    verificationRuns, verificationOffset, setVerificationOffset,
    loading, busyId, error, notice, loadLifecycle, requestDeletion, queueExecution,
    runVerification, issueReceipt, refreshExecutionHistory, receipt, resolveResurrection,
  };
}
