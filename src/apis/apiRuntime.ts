import { API_METHODS, API_PATHS } from "@afterimage/contracts";
import { writeErrorResponse } from "../controllers/http.controller";
import { loadApiConfig } from "../configs";
import { featureApiUnavailable } from "../errors";
import { routeApiRequest } from "../routes";
import { createCatalogRouteRuntime } from "./catalogRouteRuntime";
import { applyApiCors } from "./cors";

const { allowedOrigins } = loadApiConfig();

let catalogRuntime: ReturnType<typeof createCatalogRouteRuntime> | undefined;

export async function routeApiRequestWithRuntime(request: Request, requestId: string): Promise<Response> {
  const url = new URL(request.url);
  const runtimePaths: readonly string[] = [
    API_PATHS.identity,
    API_PATHS.sources,
    API_PATHS.sourceLegalHold,
    API_PATHS.projects,
    API_PATHS.connectors,
    API_PATHS.connectorHealth,
    API_PATHS.vectorSearch,
    API_PATHS.lineage,
    API_PATHS.artifacts,
    API_PATHS.deletions,
    API_PATHS.deletionExecutions,
    API_PATHS.verificationRuns,
    API_PATHS.resurrections,
    API_PATHS.receipts,
    API_PATHS.organizations,
    API_PATHS.auditEvents,
    API_PATHS.tombstones,
  ];
  const needsRuntime = runtimePaths.includes(url.pathname) &&
    (request.method === API_METHODS.Get || request.method === API_METHODS.Post || request.method === API_METHODS.Put);
  let response: Response;
  if (!needsRuntime) {
    response = await routeApiRequest(request, requestId);
  } else {
    try {
      catalogRuntime ??= createCatalogRouteRuntime();
      response = await routeApiRequest(request, requestId, catalogRuntime);
    } catch {
      response = writeErrorResponse(featureApiUnavailable(), requestId);
    }
  }
  return applyApiCors(request, response, requestId, allowedOrigins);
}
