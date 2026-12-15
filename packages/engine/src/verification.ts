import type { VerificationStatus } from "../../contracts/src/enums";

export type ObservationOutcome = "absent" | "present" | "unreachable";
export type ArtifactVerdict = "gone" | "lingering" | "unverified";
export type { VerificationStatus };

export type Observation = { artifactId: string; outcome: ObservationOutcome };
export type ArtifactCheck = {
  artifactId: string;
  outcome: ObservationOutcome;
  verdict: ArtifactVerdict;
};
export type VerificationResult = { status: VerificationStatus; checks: ArtifactCheck[] };

const VERDICT_BY_OUTCOME: Record<ObservationOutcome, ArtifactVerdict> = {
  absent: "gone",
  present: "lingering",
  unreachable: "unverified",
};

export function evaluateVerification(
  scope: readonly string[],
  observations: readonly Observation[],
): VerificationResult {
  const observed = new Map(observations.map((item) => [item.artifactId, item.outcome]));
  const checks = scope.map((artifactId): ArtifactCheck => {
    const outcome = observed.get(artifactId) ?? "unreachable";
    return { artifactId, outcome, verdict: VERDICT_BY_OUTCOME[outcome] };
  });
  return { status: summarize(checks), checks };
}

function summarize(checks: readonly ArtifactCheck[]): VerificationStatus {
  if (checks.some((check) => check.verdict === "lingering")) return "failed";
  if (checks.every((check) => check.verdict === "gone")) return "verified";
  return "partially_verified";
}
