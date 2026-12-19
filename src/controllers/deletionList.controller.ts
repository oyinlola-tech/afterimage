import { HEADERS, deletionListResponseSchema } from "@afterimage/contracts";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { listDeletionsQuery } from "../services/deletions";
import { toDeletionView } from "../dtos";
import { writeErrorResponse } from "./http.controller";

export async function listDeletionsController(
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
    const query = Object.fromEntries(new URL(request.url).searchParams.entries());
    const page = await listDeletionsQuery(context, query, dependencies.deletionUnitOfWork);
    const response = deletionListResponseSchema.parse({
      data: { ...page, items: page.items.map(toDeletionView) },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
