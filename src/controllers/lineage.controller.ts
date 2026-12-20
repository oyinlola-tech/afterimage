import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import {
  artifactResponseSchema,
  getSourceLineageSchema,
  sourceLineageResponseSchema,
} from "@afterimage/contracts";
import { toArtifactView, toSourceView } from "../dtos";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { getSourceLineageQuery, recordArtifactCommand } from "../services/lineage";
import { parseInput } from "../validators";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function recordArtifactController(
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
    const artifact = await recordArtifactCommand(context, await readJsonBody(request), dependencies);
    const response = artifactResponseSchema.parse({ data: toArtifactView(artifact), requestId });
    return Response.json(response, {
      status: HTTP_STATUS.Created,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function getSourceLineageController(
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
      getSourceLineageSchema,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );
    const lineage = await dependencies.unitOfWork.transaction(context.organizationId, (repositories) =>
      getSourceLineageQuery(context, input.sourceId, repositories));
    const response = sourceLineageResponseSchema.parse({
      data: {
        source: toSourceView(lineage.source),
        artifacts: lineage.artifacts.map(toArtifactView),
        trace: lineage.trace,
      },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
