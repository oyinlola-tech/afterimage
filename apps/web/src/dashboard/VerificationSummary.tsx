import type { VerificationRunResponse } from "@afterimage/contracts";
import { DeletionStatus } from "@afterimage/contracts";
import { DASHBOARD_LIFECYCLE_LABELS } from "../constants";

export function VerificationSummary({
  verification,
}: {
  verification: VerificationRunResponse["data"];
}) {
  return (
    <section className="console-verification-summary" aria-labelledby="verification-summary-title">
      <div className="console-section-heading">
        <h3 id="verification-summary-title">Latest verification result</h3>
        <span>{DASHBOARD_LIFECYCLE_LABELS[verification.status] ?? verification.status}</span>
      </div>
      <p className="console-muted">
        {verification.checks.length} configured check(s) recorded at {formatDate(verification.completedAt)}.
        This result does not cover unconfigured retrieval systems or prove physical erasure.
      </p>
      {verification.checks.length ? (
        <div className="console-record-list">
          {verification.checks.map((check) => (
            <article className="console-record" key={`${check.artifactId}-${check.observedAt}`}>
              <div>
                <strong>Artifact {check.artifactId}</strong>
                <p>Observation: {check.outcome} · assessment: {check.verdict}</p>
              </div>
              <time dateTime={check.observedAt}>{formatDate(check.observedAt)}</time>
            </article>
          ))}
        </div>
      ) : (
        <p className="console-empty">No configured checks produced an observation.</p>
      )}
      {verification.status !== DeletionStatus.Verified && (
        <p className="console-message is-error" role="note">
          The configured checks did not establish a verified outcome.
        </p>
      )}
    </section>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
