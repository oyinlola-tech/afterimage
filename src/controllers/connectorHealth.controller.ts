import { HEADERS, connectorHealthResponseSchema } from "@afterimage/contracts";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { checkConnectorQuery } from "../services/connectors";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function checkConnectorController(
  request: Request, requestId: string, dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveTenantContextMiddleware(request.headers, {
      authenticator: dependencies.authenticator,
      memberships: dependencies.memberships,
      ids: { next: () => requestId },
    });
    const data = await checkConnectorQuery(context, await readJsonBody(request), dependencies);
    return Response.json(connectorHealthResponseSchema.parse({ data, requestId }), {
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
