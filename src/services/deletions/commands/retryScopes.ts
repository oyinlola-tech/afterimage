import { RETRYABLE_DELETION_RESULTS } from "@afterimage/contracts";
import { ERROR_MESSAGES, conflict } from "../../../errors";
import type { DeletionAttempt } from "../../../models";

type DeletionTarget = { scopeKey: string };

export function selectRequestedTargets<Target extends DeletionTarget>(
  targets: readonly Target[],
  scopeKeys?: readonly string[],
): Target[] {
  if (!scopeKeys) return [...targets];
  const requested = new Set(scopeKeys);
  const selected = targets.filter(({ scopeKey }) => requested.has(scopeKey));
  if (selected.length !== requested.size) throw conflict(ERROR_MESSAGES.DeletionRetryScopeInvalid);
  return selected;
}

export function assertRetryableScopes(
  scopeKeys: readonly string[],
  attempts: readonly DeletionAttempt[],
  knownScopeKeys: readonly string[],
): void {
  if (scopeKeys.some((scopeKey) => !knownScopeKeys.includes(scopeKey))) {
    throw conflict(ERROR_MESSAGES.DeletionRetryScopeInvalid);
  }
  const latestByScope = new Map<string, DeletionAttempt>();
  for (const attempt of attempts) {
    const latest = latestByScope.get(attempt.scopeKey);
    if (!latest || attempt.attemptNumber > latest.attemptNumber) latestByScope.set(attempt.scopeKey, attempt);
  }
  if (scopeKeys.some((scopeKey) => {
    const latest = latestByScope.get(scopeKey);
    return !latest || !RETRYABLE_DELETION_RESULTS.some((result) => result === latest.result);
  })) throw conflict(ERROR_MESSAGES.DeletionRetryNotAllowed);
}

export function sameScopes(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((scopeKey) => right.includes(scopeKey));
}
