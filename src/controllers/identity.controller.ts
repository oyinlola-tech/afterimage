import { HEADERS, identityResponseSchema } from "@afterimage/contracts";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { writeErrorResponse } from "./http.controller";

export async function getIdentityController(
  request: Request, requestId: string, dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveTenantContextMiddleware(request.headers, {
      authenticator: dependencies.authenticator,
      memberships: dependencies.memberships,
      ids: { next: () => requestId },
    });
    const response = identityResponseSchema.parse({
      data: { subject: context.actorId, organizationId: context.organizationId, role: context.role },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
