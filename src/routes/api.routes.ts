import { API_METHODS, API_PATHS } from "../../packages/contracts/src/constants";
import {
  createProjectController,
  getApiStatus,
  listConnectorsController,
  getSourceLineageController,
  listProjectsController,
  listSourcesController,
  registerSourceController,
  registerConnectorController,
  recordArtifactController,
  getDeletionController,
  requestDeletionController,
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
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.status) {
    return getApiStatus(requestId);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.projects && dependencies) {
    return listProjectsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.connectors && dependencies) {
    return listConnectorsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.lineage && dependencies) {
    return getSourceLineageController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.artifacts && dependencies) {
    return recordArtifactController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.deletions && dependencies) {
    return getDeletionController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.deletions && dependencies) {
    return requestDeletionController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.connectors && dependencies) {
    return registerConnectorController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.projects && dependencies) {
    return createProjectController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.sources && dependencies) {
    return listSourcesController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.sources && dependencies) {
    return registerSourceController(request, requestId, dependencies);
  }
  return writeErrorResponse(notFound("API route"), requestId);
}
