import { getDeletionExecutionSchema } from "@afterimage/contracts";
import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { DeletionExecutionUnitOfWork } from "../../../interfaces";
import type { TenantContext } from "../../../types";
import { parseInput } from "../../../validators";

export async function getDeletionExecutionQuery(
  context: TenantContext,
  input: unknown,
  unitOfWork: DeletionExecutionUnitOfWork,
) {
  const request = parseInput(getDeletionExecutionSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRead)) throw forbidden();

  return unitOfWork.transaction(context.organizationId, async (repositories) => {
    const deletion = await repositories.deletions.findById(context.organizationId, request.deletionId);
    if (!deletion) throw notFound("Deletion request");
    const attempts = await repositories.deletionAttempts.findAll(context.organizationId, {
      deletionId: deletion.id,
    });
    const items = await Promise.all(attempts.map(async (attempt) => {
      const job = await repositories.deletionJobs.findByAttemptId(context.organizationId, attempt.id);
      return {
        id: attempt.id,
        deletionId: attempt.deletionId,
        scopeKey: attempt.scopeKey,
        connectorId: attempt.connectorId,
        artifactId: attempt.artifactId,
        attemptNumber: attempt.attemptNumber,
        operation: attempt.operation,
        result: attempt.result,
        errorClass: attempt.errorClass,
        retryState: attempt.retryState,
        startedAt: attempt.startedAt,
        completedAt: attempt.completedAt,
        job: job ? {
          id: job.id,
          status: job.status,
          claimCount: job.claimCount,
          createdAt: job.createdAt,
          startedAt: job.startedAt,
          completedAt: job.completedAt,
        } : null,
      };
    }));
    return { deletionId: deletion.id, items };
  });
}
