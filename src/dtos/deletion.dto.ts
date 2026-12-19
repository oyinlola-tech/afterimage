import type { Deletion } from "../models";

export function toDeletionView(deletion: Deletion) {
  return {
    id: deletion.id,
    projectId: deletion.projectId,
    sourceId: deletion.sourceId,
    status: deletion.status,
    reason: deletion.reason,
    artifactIds: deletion.artifactIds,
    checks: deletion.checks,
    requestedAt: deletion.requestedAt,
    completedAt: deletion.completedAt,
  };
}
