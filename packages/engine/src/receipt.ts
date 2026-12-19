import {
  ArtifactVerdict,
  DeletionAttemptErrorClass,
  DeletionAttemptResult,
  DeletionOperation,
  DeletionStatus,
  ObservationOutcome,
  RetryState,
  VerificationStatus,
} from "@afterimage/contracts";

export type JsonValue =
  string | number | boolean | null | readonly JsonValue[] | { readonly [key: string]: JsonValue };

export function canonicalJson(value: JsonValue): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  const record = value as { readonly [key: string]: JsonValue };
  const entries = Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`);
  return `{${entries.join(",")}}`;
}

export type ReceiptCheck = {
  artifactId: string;
  connectorId: string | null;
  outcome: ObservationOutcome;
  verdict: ArtifactVerdict;
  observedAt: string;
};
export type ReceiptAttempt = {
  scopeKey: string;
  connectorId: string;
  artifactId: string | null;
  attemptNumber: number;
  operation: DeletionOperation;
  result: DeletionAttemptResult;
  errorClass: DeletionAttemptErrorClass | null;
  retryState: RetryState;
  startedAt: string | null;
  completedAt: string | null;
};
export type ReceiptVerificationRun = {
  id: string;
  status: VerificationStatus;
  checks: readonly ReceiptCheck[];
  startedAt: string;
  completedAt: string;
};

export type ReceiptInput = {
  version: string;
  organizationId: string;
  deletionId: string;
  sourceId: string;
  status: DeletionStatus;
  requestedAt: string;
  completedAt: string | null;
  checks: readonly ReceiptCheck[];
  attempts?: readonly ReceiptAttempt[];
  verificationRuns?: readonly ReceiptVerificationRun[];
};

export function buildReceiptPayload(input: ReceiptInput): string {
  const checks = [...input.checks]
    .sort((a, b) => a.artifactId.localeCompare(b.artifactId))
    .map((check) => ({ ...check }));
  const attempts = [...(input.attempts ?? [])]
    .sort((a, b) => a.scopeKey.localeCompare(b.scopeKey) || a.attemptNumber - b.attemptNumber)
    .map((attempt) => ({ ...attempt }));
  const verificationRuns = [...(input.verificationRuns ?? [])]
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt) || a.id.localeCompare(b.id))
    .map((run) => ({
      ...run,
      checks: [...run.checks].sort((a, b) => a.artifactId.localeCompare(b.artifactId)),
    }));
  const checkedSystems = [...new Set(checks.flatMap((check) => check.connectorId ?? []))].sort();
  const attemptedSystems = [...new Set(attempts.map((attempt) => attempt.connectorId))].sort();
  const unverifiedSystems = [...new Set(checks
    .filter((check) => check.connectorId && check.verdict === ArtifactVerdict.Unverified)
    .map((check) => check.connectorId as string))].sort();
  return canonicalJson({
    ...input,
    checks,
    attempts,
    verificationRuns,
    checkedSystems,
    attemptedSystems,
    unverifiedSystems,
  });
}
