"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { ProjectListResponse, SourceListResponse } from "@afterimage/contracts";
import { LIMITS } from "@afterimage/contracts";
import type { DashboardConfiguration } from "../config";
import { LifecycleRecords } from "./LifecycleRecords";
import { DeletionScopePreviewCard } from "./DeletionScopePreviewCard";
import { VerificationSummary } from "./VerificationSummary";
import { ReceiptSummary } from "./ReceiptSummary";
import { useDeletionLifecycle } from "./useDeletionLifecycle";
import { useDeletionScopePreview } from "./useDeletionScopePreview";

type Project = ProjectListResponse["data"]["items"][number];
type Source = SourceListResponse["data"]["items"][number];

export function DeletionLifecyclePanel({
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
  const lifecycle = useDeletionLifecycle({ configuration, organizationId, projects, sources });
  const [sourceId, setSourceId] = useState("");
  const [reason, setReason] = useState("");
  const scopePreview = useDeletionScopePreview({ configuration, organizationId, sourceId });
  const projectId = lifecycle.projectId;
  const projectSources = sources.filter((source) => source.projectId === projectId);
  const eligibleSources = projectSources.filter((source) => !source.deletedAt && !source.legalHold);

  useEffect(() => {
    const firstEligibleSource = sources.find((source) =>
      source.projectId === projectId && !source.deletedAt && !source.legalHold,
    );
    setSourceId(firstEligibleSource?.id ?? "");
  }, [projectId, sources]);

  function submitDeletion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void lifecycle.requestDeletion(sourceId, reason).then((succeeded) => {
      if (succeeded) setReason("");
      if (succeeded) void scopePreview.reload();
    });
  }

  const selectedSourceIsEligible = eligibleSources.some((source) => source.id === sourceId);
  const canRequestDeletion = selectedSourceIsEligible &&
    scopePreview.preview?.source.id === sourceId &&
    scopePreview.preview.blockedReason === null &&
    !scopePreview.loading && !scopePreview.error;

  return (
    <section className="console-record-section" id="deletions" aria-labelledby="lifecycle-title">
      <div className="console-section-heading">
        <div><p className="console-kicker">LIFECYCLE</p><h2 id="lifecycle-title">Deletion and evidence</h2></div>
        <label className="console-lifecycle-project">Project
          <select onChange={(event) => lifecycle.selectProject(event.target.value)} value={lifecycle.projectId}>
            {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </select>
        </label>
      </div>
      {lifecycle.notice && <p className="console-message" role="status">{lifecycle.notice}</p>}
      {lifecycle.error && <div className="console-error-state">
        <p className="console-message is-error" role="alert">{lifecycle.error}</p>
        <button className="console-button" onClick={() => void lifecycle.loadLifecycle()} type="button">Retry loading</button>
      </div>}
      <form className="console-lifecycle-form" onSubmit={submitDeletion}>
        <label>Source
          <select disabled={Boolean(lifecycle.busyId) || !eligibleSources.length} onChange={(event) => setSourceId(event.target.value)} required value={sourceId}>
            {eligibleSources.map((source) => <option key={source.id} value={source.id}>{source.name}</option>)}
          </select>
        </label>
        <label>Reason
          <input
            disabled={Boolean(lifecycle.busyId)}
            maxLength={LIMITS.reasonMaxLength}
            minLength={1}
            onChange={(event) => setReason(event.target.value)}
            required
            value={reason}
          />
        </label>
        <DeletionScopePreviewCard
          preview={scopePreview.preview}
          loading={scopePreview.loading}
          error={scopePreview.error}
          onRetry={() => void scopePreview.reload()}
        />
        <button className="console-button is-primary" disabled={Boolean(lifecycle.busyId) || !canRequestDeletion} type="submit">
          {lifecycle.busyId === "request" ? "Recording…" : "Request deletion"}
        </button>
      </form>
      {!eligibleSources.length && <p className="console-muted">Register an eligible source for this project before requesting deletion. Sources on legal hold or already deleted are excluded.</p>}
      {lifecycle.loading ? <p className="console-empty" role="status">Loading lifecycle records…</p> : lifecycle.deletions || lifecycle.tombstones || lifecycle.resurrections ? (
        <LifecycleRecords
          deletions={lifecycle.deletions}
          executionHistory={lifecycle.executionHistory}
          tombstones={lifecycle.tombstones}
          resurrections={lifecycle.resurrections}
          busyId={lifecycle.busyId}
          onExecute={lifecycle.queueExecution}
          onRetry={lifecycle.queueExecution}
          onVerify={lifecycle.runVerification}
          onReceipt={lifecycle.issueReceipt}
          onRefreshExecution={lifecycle.refreshExecutionHistory}
          onDeletionPageChange={lifecycle.setDeletionOffset}
          onTombstonePageChange={lifecycle.setTombstoneOffset}
          onResurrectionPageChange={lifecycle.setResurrectionOffset}
          onResolveResurrection={(input) => void lifecycle.resolveResurrection(input)}
        />
      ) : !lifecycle.error ? <p className="console-empty">Create a project to view its lifecycle records.</p> : null}
      <VerificationSummary
        history={lifecycle.verificationRuns}
        loading={lifecycle.loading}
        onPageChange={lifecycle.setVerificationOffset}
        onRefresh={() => void lifecycle.loadLifecycle()}
      />
      {lifecycle.receipt && <ReceiptSummary integrity={lifecycle.receipt} />}
    </section>
  );
}
