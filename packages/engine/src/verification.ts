import {
  ArtifactVerdict,
  DeletionStatus,
  ObservationOutcome,
} from "@afterimage/contracts";
import type { VerificationStatus } from "@afterimage/contracts";

export type { ArtifactVerdict, ObservationOutcome, VerificationStatus } from "@afterimage/contracts";

export type Observation = { artifactId: string; outcome: ObservationOutcome };
export type ArtifactCheck = {
  artifactId: string;
  outcome: ObservationOutcome;
  verdict: ArtifactVerdict;
};
export type VerificationResult = { status: VerificationStatus; checks: ArtifactCheck[] };

const VERDICT_BY_OUTCOME: Record<ObservationOutcome, ArtifactVerdict> = {
  [ObservationOutcome.Absent]: ArtifactVerdict.Gone,
  [ObservationOutcome.Present]: ArtifactVerdict.Lingering,
  [ObservationOutcome.Unreachable]: ArtifactVerdict.Unverified,
};

export function evaluateVerification(
  scope: readonly string[],
  observations: readonly Observation[],
): VerificationResult {
  const observed = new Map(observations.map((item) => [item.artifactId, item.outcome]));
  const checks = scope.map((artifactId): ArtifactCheck => {
    const outcome = observed.get(artifactId) ?? ObservationOutcome.Unreachable;
    return { artifactId, outcome, verdict: VERDICT_BY_OUTCOME[outcome] };
  });
  return { status: summarize(checks), checks };
}

function summarize(checks: readonly ArtifactCheck[]): VerificationStatus {
  if (checks.some((check) => check.verdict === ArtifactVerdict.Lingering)) return DeletionStatus.Failed;
  if (checks.every((check) => check.verdict === ArtifactVerdict.Gone)) return DeletionStatus.Verified;
  return DeletionStatus.PartiallyVerified;
}
