import type { DeletionExecutionStatusResponse } from "@afterimage/contracts";
import { DASHBOARD_ATTEMPT_RESULT_LABELS } from "../constants";

type Attempt = DeletionExecutionStatusResponse["data"]["items"][number];

export function DeletionAttemptHistory({ items }: {
  items: Attempt[] | null | undefined;
}) {
  if (items === undefined) return <p className="console-muted">Refresh attempts to load persisted worker results.</p>;
  if (items === null) return <p className="console-muted">Attempt history could not be loaded.</p>;
  if (!items.length) return <p className="console-muted">No connector attempts have been queued.</p>;

  return (
    <ol className="console-attempt-list" aria-label="Deletion worker attempts">
      {items.map((attempt) => (
        <li key={attempt.id}>
          <strong>{DASHBOARD_ATTEMPT_RESULT_LABELS[attempt.result] ?? attempt.result}</strong>
          <span>Scope: {attempt.scopeKey}</span>
          <span>Attempt {attempt.attemptNumber} · retry {attempt.retryState}</span>
          <span>
            Worker job: {attempt.job?.status ?? "unavailable"}
            {attempt.job ? ` · claims ${attempt.job.claimCount}` : ""}
          </span>
          {attempt.errorClass && <span>Failure class: {attempt.errorClass}</span>}
          <span>{formatAttemptTime(attempt)}</span>
        </li>
      ))}
    </ol>
  );
}

function formatAttemptTime(attempt: Attempt): string {
  if (attempt.completedAt) return `Completed ${formatDate(attempt.completedAt)}`;
  if (attempt.startedAt) return `Started ${formatDate(attempt.startedAt)}`;
  return "Not started";
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
