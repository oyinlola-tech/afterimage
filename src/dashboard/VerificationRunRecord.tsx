import type { VerificationRunListResponse } from "@afterimage/contracts";
import { DASHBOARD_LIFECYCLE_LABELS } from "../constants";

type VerificationRun = VerificationRunListResponse["data"]["items"][number];

export function VerificationRunRecord({ run }: { run: VerificationRun }) {
  return (
    <article className="console-record">
      <div className="console-section-heading">
        <div>
          <strong>{DASHBOARD_LIFECYCLE_LABELS[run.status] ?? run.status}</strong>
          <p>Run {run.id} · deletion {run.deletionId}</p>
        </div>
        <time dateTime={run.completedAt}>{formatDate(run.completedAt)}</time>
      </div>
      {run.checks.length ? run.checks.map((check) => (
        <p key={`${check.artifactId}-${check.observedAt}`}>
          Artifact {check.artifactId} · connector {check.connectorId ?? "unknown"} · {check.outcome} · {check.verdict}
          {" · "}{formatDate(check.observedAt)}
        </p>
      )) : <p>No configured checks produced an observation.</p>}
    </article>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
