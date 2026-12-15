import { HEADERS, HTTP_STATUS } from "../../packages/contracts/src/constants";
import {
  artifactResponseSchema,
  getSourceLineageSchema,
  sourceLineageResponseSchema,
} from "../../packages/contracts/src/schemas";
import type { Artifact } from "../models";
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
        source: {
          id: lineage.source.id,
          projectId: lineage.source.projectId,
          connectorId: lineage.source.connectorId,
          name: lineage.source.name,
          externalRef: lineage.source.externalRef,
          legalHold: lineage.source.legalHold,
          deletedAt: lineage.source.deletedAt,
          createdAt: lineage.source.createdAt,
        },
        artifacts: lineage.artifacts.map(toArtifactView),
      },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toArtifactView(artifact: Artifact) {
  return {
    id: artifact.id,
    projectId: artifact.projectId,
    sourceId: artifact.sourceId,
    parentArtifactIds: artifact.parentArtifactIds,
    connectorId: artifact.connectorId,
    kind: artifact.kind,
    locator: artifact.locator,
    createdAt: artifact.createdAt,
  };
}
