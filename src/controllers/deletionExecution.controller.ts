import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import { deletionExecutionResponseSchema } from "@afterimage/contracts";
import { featureApiUnavailable } from "../errors";
import type { DeletionAttempt } from "../models";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { executeDeletionCommand } from "../services/deletions";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function executeDeletionController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveTenantContextMiddleware(request.headers, {
      authenticator: dependencies.authenticator,
      memberships: dependencies.memberships,
      ids: { next: () => requestId },
    });
    if (!dependencies.deletionExecutionUnitOfWork || !dependencies.deletionJobPublisher) {
      throw featureApiUnavailable();
    }
    const result = await executeDeletionCommand(context, await readJsonBody(request), {
      unitOfWork: dependencies.deletionExecutionUnitOfWork,
      publisher: dependencies.deletionJobPublisher,
      ids: dependencies.ids,
      clock: dependencies.clock,
    });
    const response = deletionExecutionResponseSchema.parse({
      data: {
        deletionId: result.deletionId,
        status: result.status,
        jobIds: result.jobIds,
        items: result.attempts.map(toAttemptView),
      },
      requestId,
    });
    return Response.json(response, {
      status: result.replayed ? HTTP_STATUS.Ok : HTTP_STATUS.Accepted,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toAttemptView(attempt: DeletionAttempt) {
  return {
    id: attempt.id,
    deletionId: attempt.deletionId,
    connectorId: attempt.connectorId,
    artifactId: attempt.artifactId,
    attemptNumber: attempt.attemptNumber,
    operation: attempt.operation,
    result: attempt.result,
    errorClass: attempt.errorClass,
    retryState: attempt.retryState,
    startedAt: attempt.startedAt,
    completedAt: attempt.completedAt,
  };
}
