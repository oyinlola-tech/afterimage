import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import { projectListResponseSchema, projectResponseSchema } from "@afterimage/contracts";
import type { ProjectView } from "@afterimage/contracts";
import { listProjectsQuery, createProjectCommand, getProjectQuery } from "../services/projects";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function createProjectController(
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
    const project = await createProjectCommand(context, await readJsonBody(request), dependencies);
    const response = projectResponseSchema.parse({ data: toProjectView(project), requestId });
    return Response.json(response, { status: HTTP_STATUS.Created, headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function listProjectsController(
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
    const query = Object.fromEntries(new URL(request.url).searchParams.entries());
    const page = await listProjectsQuery(context, query, dependencies);
    const response = projectListResponseSchema.parse({
      data: { ...page, items: page.items.map(toProjectView) }, requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function getProjectController(
  request: Request, requestId: string, dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveTenantContextMiddleware(request.headers, {
      authenticator: dependencies.authenticator,
      memberships: dependencies.memberships,
      ids: { next: () => requestId },
    });
    const query = Object.fromEntries(new URL(request.url).searchParams.entries());
    const project = await getProjectQuery(context, query, dependencies.unitOfWork);
    return Response.json(projectResponseSchema.parse({ data: toProjectView(project), requestId }), {
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toProjectView(project: {
  id: string; name: string; description: string; createdAt: string;
}): ProjectView {
  return {
    id: project.id,
    name: project.name,
    description: project.description,
    createdAt: project.createdAt,
  };
}
