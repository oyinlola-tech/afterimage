import type { ReceiptPayload } from "@afterimage/contracts";
import { DASHBOARD_ATTEMPT_RESULT_LABELS } from "../constants";

export function ReceiptPayloadDetails({ payload }: { payload: ReceiptPayload }) {
  const systemName = (systemId: string) =>
    payload.registeredSystems.find((system) => system.id === systemId)?.name ?? systemId;

  return (
    <div className="console-receipt-details">
      <section aria-labelledby="receipt-scope-title">
        <h4 id="receipt-scope-title">Recorded deletion scope</h4>
        <p>Request status: {payload.status} · {payload.artifactIds.length} source/artifact identifier(s).</p>
        <ul>{payload.artifactIds.map((artifactId) => <li key={artifactId}>{artifactId}</li>)}</ul>
      </section>
      <section aria-labelledby="receipt-systems-title">
        <h4 id="receipt-systems-title">Registered systems and checks</h4>
        <p>Systems with recorded checks: {formatSystems(payload.checkedSystems, systemName)}</p>
        <p>Systems with deletion attempts: {formatSystems(payload.attemptedSystems, systemName)}</p>
        <p>Registered systems without a recorded check: {formatSystems(
          payload.systemsNotChecked.map((system) => system.id),
          systemName,
        )}</p>
        <p>Systems with unverified checks: {formatSystems(payload.unverifiedSystems, systemName)}</p>
      </section>
      <section aria-labelledby="receipt-operations-title">
        <h4 id="receipt-operations-title">Recorded operations</h4>
        {payload.attempts.length ? (
          <ul>{payload.attempts.map((attempt, index) => (
            <li key={`${attempt.scopeKey}-${attempt.attemptNumber}-${index}`}>
              {systemName(attempt.connectorId)} · {attempt.operation} · {
                DASHBOARD_ATTEMPT_RESULT_LABELS[attempt.result] ?? attempt.result
              }
              {attempt.artifactId ? ` · artifact ${attempt.artifactId}` : " · source"}
              {attempt.errorClass ? ` · ${attempt.errorClass}` : ""}
            </li>
          ))}</ul>
        ) : <p>No deletion operations are recorded.</p>}
      </section>
      <section aria-labelledby="receipt-verification-title">
        <h4 id="receipt-verification-title">Verification results</h4>
        {payload.verificationRuns.length ? payload.verificationRuns.map((run) => (
          <div className="console-receipt-run" key={run.id}>
            <strong>{run.status}</strong>
            <span>Completed {formatDate(run.completedAt)}</span>
            {run.checks.length ? (
              <ul>{run.checks.map((check) => (
                <li key={`${check.artifactId}-${check.observedAt}`}>
                  Artifact {check.artifactId} · {check.outcome} · {check.verdict} · {formatDate(check.observedAt)}
                </li>
              ))}</ul>
            ) : <p>No probe observations in this run.</p>}
          </div>
        )) : <p>No verification runs are recorded.</p>}
      </section>
      <section aria-labelledby="receipt-limits-title">
        <h4 id="receipt-limits-title">Known limitations</h4>
        <ul>{payload.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}</ul>
      </section>
    </div>
  );
}

function formatSystems(systemIds: readonly string[], systemName: (id: string) => string): string {
  return systemIds.length ? systemIds.map(systemName).join(", ") : "None recorded";
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
