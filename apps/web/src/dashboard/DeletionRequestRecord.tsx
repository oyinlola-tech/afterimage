import {
  DeletionStatus,
  type DeletionExecutionStatusResponse,
  type DeletionListResponse,
} from "@afterimage/contracts";
import { DASHBOARD_LIFECYCLE_LABELS } from "../constants";
import { DeletionAttemptHistory } from "./DeletionAttemptHistory";

type Deletion = DeletionListResponse["data"]["items"][number];
type Attempt = DeletionExecutionStatusResponse["data"]["items"][number];

export function DeletionRequestRecord({
  deletion,
  attempts,
  busy,
  onExecute,
  onVerify,
  onReceipt,
  onRefreshExecution,
}: {
  deletion: Deletion;
  attempts: Attempt[] | null | undefined;
  busy: boolean;
  onExecute: (deletionId: string) => void;
  onVerify: (deletionId: string) => void;
  onReceipt: (deletionId: string) => void;
  onRefreshExecution: (deletionId: string) => void;
}) {
  return (
    <article className="console-record console-lifecycle-record">
      <div className="console-lifecycle-row">
        <div className="console-lifecycle-summary">
          <strong>{deletion.reason}</strong>
          <p>{deletion.artifactIds.length} known artifact(s) · requested {formatDate(deletion.requestedAt)}</p>
          <span className={`console-status ${statusClass(deletion.status)}`}>
            {DASHBOARD_LIFECYCLE_LABELS[deletion.status] ?? deletion.status}
          </span>
        </div>
        <div className="console-lifecycle-actions">
          <button className="console-button is-quiet" disabled={busy} onClick={() => onRefreshExecution(deletion.id)} type="button">
            Refresh attempts
          </button>
          <button className="console-button is-quiet" disabled={busy} onClick={() => onExecute(deletion.id)} type="button">
            Queue execution
          </button>
          <button className="console-button is-quiet" disabled={busy} onClick={() => onVerify(deletion.id)} type="button">
            Run checks
          </button>
          <button className="console-button is-quiet" disabled={busy} onClick={() => onReceipt(deletion.id)} type="button">
            Issue receipt
          </button>
        </div>
      </div>
      <DeletionAttemptHistory items={attempts} />
    </article>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function statusClass(status: Deletion["status"]): string {
  if (status === DeletionStatus.Failed) return "is-failed";
  if (status === DeletionStatus.Verified) return "is-verified";
  if (status === DeletionStatus.Held) return "is-held";
  return "is-pending";
}
