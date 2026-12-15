import { API_METHODS, API_PATHS } from "../../packages/contracts/src/constants";
import { writeErrorResponse } from "../controllers/http.controller";
import { featureApiUnavailable } from "../errors";
import { routeApiRequest } from "../routes";
import { createSourceRouteRuntime } from "./sourceRouteRuntime";

let sourceRuntime: ReturnType<typeof createSourceRouteRuntime> | undefined;

export async function routeApiRequestWithRuntime(request: Request, requestId: string): Promise<Response> {
  const url = new URL(request.url);
  const needsRuntime = [API_PATHS.sources, API_PATHS.projects, API_PATHS.connectors, API_PATHS.lineage, API_PATHS.artifacts].includes(url.pathname)
    && (request.method === API_METHODS.Get || request.method === API_METHODS.Post);
  if (!needsRuntime) return routeApiRequest(request, requestId);
  try {
    sourceRuntime ??= createSourceRouteRuntime();
  } catch {
    return writeErrorResponse(
      featureApiUnavailable(),
      requestId,
    );
  }
  return routeApiRequest(request, requestId, sourceRuntime);
}
