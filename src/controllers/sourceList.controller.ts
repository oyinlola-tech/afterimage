import { HEADERS } from "@afterimage/contracts";
import { sourceListResponseSchema } from "@afterimage/contracts";
import { toSourceView } from "../dtos";
import { listSourcesQuery } from "../services/sources";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { writeErrorResponse } from "./http.controller";

export async function listSourcesController(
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
    const url = new URL(request.url);
    const query = Object.fromEntries(url.searchParams.entries());
    const page = await listSourcesQuery(context, query, dependencies);
    const response = sourceListResponseSchema.parse({
      data: {
        ...page,
        items: page.items.map(toSourceView),
      },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
