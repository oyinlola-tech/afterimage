import { VerificationStatus, type VerificationRunListResponse } from "@afterimage/contracts";
import { VerificationRunRecord } from "./VerificationRunRecord";

export function VerificationSummary({
  history,
  loading,
  onRefresh,
  onPageChange,
}: {
  history: VerificationRunListResponse["data"] | null;
  loading: boolean;
  onRefresh: () => void;
  onPageChange: (offset: number) => void;
}) {
  const start = history && history.total > 0 ? history.offset + 1 : 0;
  const end = history ? Math.min(history.offset + history.items.length, history.total) : 0;
  return (
    <section className="console-verification-summary" aria-labelledby="verification-summary-title">
      <div className="console-section-heading">
        <h3 id="verification-summary-title">Verification history</h3>
        <button className="console-button is-quiet" disabled={loading} onClick={onRefresh} type="button">
          Refresh history
        </button>
      </div>
      {history === null ? (
        <p className="console-empty">Verification history is unavailable.</p>
      ) : history.items.length ? (
        <>
          <div className="console-record-list">
            {history.items.map((run) => <VerificationRunRecord key={run.id} run={run} />)}
          </div>
          <div className="console-pagination" aria-label="Verification history pages">
            <span>Showing {start}–{end} of {history.total} run(s)</span>
            <div>
              <button
                className="console-button is-quiet"
                disabled={loading || history.offset === 0}
                onClick={() => onPageChange(Math.max(0, history.offset - history.limit))}
                type="button"
              >
                Previous
              </button>
              <button
                className="console-button is-quiet"
                disabled={loading || end >= history.total}
                onClick={() => onPageChange(history.offset + history.limit)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </>
      ) : (
        <p className="console-empty">No verification runs have been recorded for this project.</p>
      )}
      <p className="console-muted">
        Results cover configured probes only. An empty result does not prove physical erasure or cover unconfigured retrieval systems.
      </p>
      {history?.items.some((run) => run.status !== VerificationStatus.Verified) && (
        <p className="console-message is-error" role="note">
          One or more recorded runs did not establish a verified outcome.
        </p>
      )}
    </section>
  );
}
