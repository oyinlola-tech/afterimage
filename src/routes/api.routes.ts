import { API_METHODS, API_PATHS } from "@afterimage/contracts";
import {
  createProjectController,
  getApiStatus,
  getIdentityController,
  listConnectorsController,
  searchVectorsController,
  checkConnectorController,
  getSourceLineageController,
  listProjectsController,
  getProjectController,
  listSourcesController,
  registerSourceController,
  registerConnectorController,
  recordArtifactController,
  getDeletionController,
  listDeletionsController,
  requestDeletionController,
  checkResurrectionsController,
  listResurrectionEventsController,
  resolveResurrectionController,
  getReceiptController,
  issueReceiptController,
  executeDeletionController,
  getDeletionExecutionController,
  getVerificationRunController,
  listVerificationRunsController,
  runVerificationController,
  createOrganizationController,
  listOrganizationsController,
  listAuditEventsController,
  listTombstonesController,
  previewDeletionScopeController,
  setSourceLegalHoldController,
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
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.identity && dependencies) {
    return getIdentityController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.organizations && dependencies) {
    return listOrganizationsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.organizations && dependencies) {
    return createOrganizationController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.auditEvents && dependencies) {
    return listAuditEventsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.tombstones && dependencies) {
    return listTombstonesController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.deletionScope && dependencies) {
    return previewDeletionScopeController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.projects && dependencies) {
    return url.searchParams.has("projectId")
      ? getProjectController(request, requestId, dependencies)
      : listProjectsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.connectors && dependencies) {
    return listConnectorsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.vectorSearch && dependencies) {
    return searchVectorsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.connectorHealth && dependencies) {
    return checkConnectorController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.lineage && dependencies) {
    return getSourceLineageController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.artifacts && dependencies) {
    return recordArtifactController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.deletions && dependencies) {
    return url.searchParams.has("deletionId")
      ? getDeletionController(request, requestId, dependencies)
      : listDeletionsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.deletions && dependencies) {
    return requestDeletionController(request, requestId, dependencies);
  }
  if (url.pathname === API_PATHS.deletionExecutions && dependencies) {
    if (request.method === API_METHODS.Post) return executeDeletionController(request, requestId, dependencies);
    if (request.method === API_METHODS.Get) return getDeletionExecutionController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.verificationRuns && dependencies) {
    return url.searchParams.has("id")
      ? getVerificationRunController(request, requestId, dependencies)
      : listVerificationRunsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.verificationRuns && dependencies) {
    return runVerificationController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.resurrections && dependencies) {
    return listResurrectionEventsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.resurrections && dependencies) {
    return checkResurrectionsController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Put && url.pathname === API_PATHS.resurrections && dependencies) {
    return resolveResurrectionController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Get && url.pathname === API_PATHS.receipts && dependencies) {
    return getReceiptController(request, requestId, dependencies);
  }
  if (request.method === API_METHODS.Post && url.pathname === API_PATHS.receipts && dependencies) {
    return issueReceiptController(request, requestId, dependencies);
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
  if (request.method === API_METHODS.Put && url.pathname === API_PATHS.sourceLegalHold && dependencies) {
    return setSourceLegalHoldController(request, requestId, dependencies);
  }
  return writeErrorResponse(notFound("API route"), requestId);
}
