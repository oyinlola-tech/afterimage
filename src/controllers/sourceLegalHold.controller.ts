import { HEADERS, sourceResponseSchema } from "@afterimage/contracts";
import { toSourceView } from "../dtos";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { setSourceLegalHoldCommand } from "../services/sources";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function setSourceLegalHoldController(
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
    const source = await setSourceLegalHoldCommand(context, await readJsonBody(request), dependencies);
    const response = sourceResponseSchema.parse({ data: toSourceView(source), requestId });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
