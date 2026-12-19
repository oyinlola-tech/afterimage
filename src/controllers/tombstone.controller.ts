import { HEADERS } from "@afterimage/contracts";
import { tombstoneListResponseSchema } from "@afterimage/contracts";
import { listTombstonesQuery } from "../services/deletions";
import { resolveTenantContextMiddleware } from "../middlewares";
import type { FeatureRouteDependencies } from "../interfaces";
import { writeErrorResponse } from "./http.controller";

export async function listTombstonesController(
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
    const page = await listTombstonesQuery(
      context,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
      dependencies.deletionUnitOfWork,
    );
    const body = tombstoneListResponseSchema.parse({
      data: {
        ...page,
        items: page.items.map(({ id, projectId, sourceId, deletionId, createdAt }) => ({
          id, projectId, sourceId, deletionId, createdAt,
        })),
      },
      requestId,
    });
    return Response.json(body, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
