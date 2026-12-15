import { API_PATHS } from "../../packages/contracts/src/constants";
import {
  createProjectController,
  getApiStatus,
  listProjectsController,
  listSourcesController,
  registerSourceController,
} from "../controllers";
import { writeErrorResponse } from "../controllers/http.controller";
import { notFound } from "../errors";
import type { FeatureRouteDependencies } from "../interfaces";

export async function routeApiRequest(
  request: Request,
  requestId: string,
  dependencies?: FeatureRouteDependencies,
): Promise<Response> {
  const url = new URL(request.url);
  if (request.method === "GET" && url.pathname === API_PATHS.status) {
    return getApiStatus(requestId);
  }
  if (request.method === "GET" && url.pathname === API_PATHS.projects && dependencies) {
    return listProjectsController(request, requestId, dependencies);
  }
  if (request.method === "POST" && url.pathname === API_PATHS.projects && dependencies) {
    return createProjectController(request, requestId, dependencies);
  }
  if (request.method === "GET" && url.pathname === API_PATHS.sources && dependencies) {
    return listSourcesController(request, requestId, dependencies);
  }
  if (request.method === "POST" && url.pathname === API_PATHS.sources && dependencies) {
    return registerSourceController(request, requestId, dependencies);
  }
  return writeErrorResponse(notFound("API route"), requestId);
}
