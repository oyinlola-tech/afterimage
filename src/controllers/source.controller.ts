import { HEADERS, HTTP_STATUS } from "../../packages/contracts/src/constants";
import { sourceResponseSchema } from "../../packages/contracts/src/schemas";
import type { SourceView } from "../../packages/contracts/src/types";
import { registerSourceCommand } from "../services/sources";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function registerSourceController(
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
    const source = await registerSourceCommand(context, input, dependencies);
    const data: SourceView = {
      id: source.id,
      projectId: source.projectId,
      connectorId: source.connectorId,
      name: source.name,
      externalRef: source.externalRef,
      legalHold: source.legalHold,
      deletedAt: source.deletedAt,
      createdAt: source.createdAt,
    };
    const response = sourceResponseSchema.parse({ data, requestId });
    return Response.json(response, { status: HTTP_STATUS.Created, headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
