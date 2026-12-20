import {
  ArtifactVerdict,
  DeletionAttemptErrorClass,
  DeletionAttemptResult,
  DeletionOperation,
  DeletionStatus,
  ObservationOutcome,
  RECEIPT_LIMITATIONS,
  RetryState,
  VerificationStatus,
  type SystemKind,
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
  artifactIds: readonly string[];
  registeredSystems: readonly { id: string; name: string; kind: SystemKind }[];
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
  const allChecks = [...checks, ...verificationRuns.flatMap((run) => run.checks)];
  const registeredSystems = [...input.registeredSystems].sort((left, right) => left.id.localeCompare(right.id));
  const checkedSystems = [...new Set(allChecks.flatMap((check) =>
    check.connectorId ? [check.connectorId] : []))].sort();
  const attemptedSystems = [...new Set(attempts.map((attempt) => attempt.connectorId))].sort();
  const unverifiedSystems = [...new Set(allChecks.flatMap((check) =>
    check.connectorId && check.verdict === ArtifactVerdict.Unverified ? [check.connectorId] : []))].sort();
  const checkedSystemIds = new Set(checkedSystems);
  const systemsNotChecked = registeredSystems.filter((system) => !checkedSystemIds.has(system.id));
  const limitations = getReceiptLimitations(allChecks.length, unverifiedSystems.length, attempts);
  return canonicalJson({
    ...input,
    artifactIds: [...input.artifactIds].sort(),
    registeredSystems,
    checks,
    attempts,
    verificationRuns,
    checkedSystems,
    attemptedSystems,
    unverifiedSystems,
    systemsNotChecked,
    limitations,
  });
}

function getReceiptLimitations(
  checkCount: number,
  unverifiedSystemCount: number,
  attempts: readonly ReceiptAttempt[],
): string[] {
  const limitations: string[] = [RECEIPT_LIMITATIONS.PhysicalErasureNotProven,
    RECEIPT_LIMITATIONS.UnregisteredSystemsOutOfScope];
  if (!checkCount) limitations.push(RECEIPT_LIMITATIONS.NoRetrievalChecksRecorded);
  if (unverifiedSystemCount) limitations.push(RECEIPT_LIMITATIONS.UnverifiedRetrievalChecks);
  if (attempts.some((attempt) => attempt.result === DeletionAttemptResult.SimulatedDeleted ||
    attempt.result === DeletionAttemptResult.SimulatedRetained)) {
    limitations.push(RECEIPT_LIMITATIONS.SimulationIsNotProviderEvidence);
  }
  return limitations;
}
