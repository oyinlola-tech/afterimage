import { HEADERS, deletionScopePreviewResponseSchema, previewDeletionScopeSchema } from "@afterimage/contracts";
import { toArtifactView, toSourceView } from "../dtos";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { previewDeletionScopeQuery } from "../services/deletions";
import { parseInput } from "../validators";
import { writeErrorResponse } from "./http.controller";

export async function previewDeletionScopeController(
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
      previewDeletionScopeSchema,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );
    const preview = await previewDeletionScopeQuery(context, input, dependencies.deletionUnitOfWork);
    const response = deletionScopePreviewResponseSchema.parse({
      data: {
        source: toSourceView(preview.source),
        artifacts: preview.artifacts.map(toArtifactView),
        artifactIds: preview.artifactIds,
        blockedReason: preview.blockedReason,
      },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
