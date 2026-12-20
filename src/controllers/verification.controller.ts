import {
  HEADERS,
  HTTP_STATUS,
  verificationRunListResponseSchema,
  verificationRunResponseSchema,
} from "@afterimage/contracts";
import { featureApiUnavailable } from "../errors";
import type { FeatureRouteDependencies } from "../interfaces";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { getVerificationRunQuery, listVerificationRunsQuery, runVerificationCommand } from "../services/verification";
import { idParamSchema, listVerificationRunsSchema, parseInput } from "../validators";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function runVerificationController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveContext(request, requestId, dependencies);
    if (!dependencies.verificationUnitOfWork || !dependencies.sourceProbe || !dependencies.connectorProbe) {
      throw featureApiUnavailable();
    }
    const run = await runVerificationCommand(context, await readJsonBody(request), {
      unitOfWork: dependencies.verificationUnitOfWork,
      sourceProbe: dependencies.sourceProbe,
      connectorProbe: dependencies.connectorProbe,
      ids: dependencies.ids,
      clock: dependencies.clock,
    });
    return Response.json(verificationRunResponseSchema.parse({ data: toRunView(run), requestId }), {
      status: HTTP_STATUS.Created,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function getVerificationRunController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveContext(request, requestId, dependencies);
    if (!dependencies.verificationUnitOfWork) throw featureApiUnavailable();
    const input = parseInput(idParamSchema, { id: new URL(request.url).searchParams.get("id") });
    const run = await dependencies.verificationUnitOfWork.transaction(context.organizationId, (repositories) =>
      getVerificationRunQuery(context, input, repositories));
    return Response.json(verificationRunResponseSchema.parse({ data: toRunView(run), requestId }), {
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function listVerificationRunsController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveContext(request, requestId, dependencies);
    if (!dependencies.verificationUnitOfWork) throw featureApiUnavailable();
    const input = parseInput(
      listVerificationRunsSchema,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );
    const page = await dependencies.verificationUnitOfWork.transaction(context.organizationId, (repositories) =>
      listVerificationRunsQuery(context, input, repositories));
    const response = verificationRunListResponseSchema.parse({
      data: { ...page, items: page.items.map(toRunView) },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

async function resolveContext(request: Request, requestId: string, dependencies: FeatureRouteDependencies) {
  return resolveTenantContextMiddleware(request.headers, {
    authenticator: dependencies.authenticator,
    memberships: dependencies.memberships,
    ids: { next: () => requestId },
  });
}

function toRunView(run: Awaited<ReturnType<typeof runVerificationCommand>>) {
  return {
    id: run.id,
    projectId: run.projectId,
    deletionId: run.deletionId,
    status: run.status,
    checks: run.checks,
    startedAt: run.startedAt,
    completedAt: run.completedAt,
  };
}
