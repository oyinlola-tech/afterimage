import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import { deletionResponseSchema, getDeletionSchema } from "@afterimage/contracts";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { getDeletionQuery, requestDeletionCommand } from "../services/deletions";
import { parseInput } from "../validators";
import { toDeletionView } from "../dtos";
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
    const input = await readJsonBody(request);
    const result = await requestDeletionCommand(context, input, {
      unitOfWork: dependencies.deletionUnitOfWork,
      ids: dependencies.ids,
      clock: dependencies.clock,
    });
    const response = deletionResponseSchema.parse({ data: toDeletionView(result.deletion), requestId });
    return Response.json(response, {
      status: result.replayed ? HTTP_STATUS.Ok : HTTP_STATUS.Created,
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
