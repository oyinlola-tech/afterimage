import { HEADERS, searchVectorsResponseSchema } from "@afterimage/contracts";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { searchVectorsQuery } from "../services/connectors";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function searchVectorsController(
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
    const data = await searchVectorsQuery(context, await readJsonBody(request), dependencies);
    return Response.json(searchVectorsResponseSchema.parse({ data, requestId }), {
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
