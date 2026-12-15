import { HEADERS, HTTP_STATUS } from "../../packages/contracts/src/constants";
import { deletionResponseSchema, getDeletionSchema } from "../../packages/contracts/src/schemas";
import type { Deletion } from "../models";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { getDeletionQuery, requestDeletionCommand } from "../services/deletions";
import { parseInput } from "../validators";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function requestDeletionController(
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
    const deletion = await requestDeletionCommand(context, await readJsonBody(request), {
      unitOfWork: dependencies.deletionUnitOfWork,
      ids: dependencies.ids,
      clock: dependencies.clock,
    });
    const response = deletionResponseSchema.parse({ data: toDeletionView(deletion), requestId });
    return Response.json(response, {
      status: HTTP_STATUS.Created,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function getDeletionController(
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
    const input = parseInput(
      getDeletionSchema,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );
    const deletion = await dependencies.deletionUnitOfWork.transaction(context.organizationId, (repositories) =>
      getDeletionQuery(context, input.deletionId, repositories));
    const response = deletionResponseSchema.parse({ data: toDeletionView(deletion), requestId });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toDeletionView(deletion: Deletion) {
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
