import { HEADERS } from "@afterimage/contracts";
import { auditEventListResponseSchema } from "@afterimage/contracts";
import { listAuditEventsQuery } from "../services/audit";
import { resolveTenantContextMiddleware } from "../middlewares";
import type { FeatureRouteDependencies } from "../interfaces";
import { writeErrorResponse } from "./http.controller";

export async function listAuditEventsController(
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
    const page = await listAuditEventsQuery(
      context,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
      dependencies.unitOfWork,
    );
    const body = auditEventListResponseSchema.parse({
      data: { ...page, items: page.items.map(({ id, action, actorId, subjectId, requestId: eventRequestId, occurredAt }) => ({
        id, action, actorId, subjectId, requestId: eventRequestId, occurredAt,
      })) },
      requestId,
    });
    return Response.json(body, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
