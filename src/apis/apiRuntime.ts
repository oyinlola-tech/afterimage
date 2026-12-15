import { API_METHODS, API_PATHS } from "../../packages/contracts/src/constants";
import { writeErrorResponse } from "../controllers/http.controller";
import { featureApiUnavailable } from "../errors";
import { routeApiRequest } from "../routes";
import { createCatalogRouteRuntime } from "./catalogRouteRuntime";

let catalogRuntime: ReturnType<typeof createCatalogRouteRuntime> | undefined;

export async function routeApiRequestWithRuntime(request: Request, requestId: string): Promise<Response> {
  const url = new URL(request.url);
  const needsRuntime = [API_PATHS.sources, API_PATHS.projects, API_PATHS.connectors, API_PATHS.lineage, API_PATHS.artifacts, API_PATHS.deletions].includes(url.pathname)
    && (request.method === API_METHODS.Get || request.method === API_METHODS.Post);
  if (!needsRuntime) return routeApiRequest(request, requestId);
  try {
    catalogRuntime ??= createCatalogRouteRuntime();
  } catch {
    return writeErrorResponse(
      featureApiUnavailable(),
      requestId,
    );
  }
  return routeApiRequest(request, requestId, catalogRuntime);
}
