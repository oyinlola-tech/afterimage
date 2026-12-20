import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import {
  resurrectionCheckResponseSchema,
  resurrectionListResponseSchema,
} from "@afterimage/contracts";
import type { ResurrectionEvent } from "../models";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { detectResurrectionsCommand, listResurrectionEventsQuery, resolveResurrectionCommand } from "../services/resurrection";
import { listResurrectionEventsSchema, parseInput, resolveResurrectionSchema } from "../validators";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function checkResurrectionsController(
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
    const events = await detectResurrectionsCommand(context, await readJsonBody(request), {
      unitOfWork: dependencies.resurrectionUnitOfWork,
      ids: dependencies.ids,
      clock: dependencies.clock,
    });
    const response = resurrectionCheckResponseSchema.parse({
      data: { items: events.map(toResurrectionView) },
      requestId,
    });
    return Response.json(response, {
      status: HTTP_STATUS.Ok,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function listResurrectionEventsController(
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
      listResurrectionEventsSchema,
      Object.fromEntries(new URL(request.url).searchParams.entries()),
    );
    const page = await dependencies.resurrectionUnitOfWork.transaction(context.organizationId, (repositories) =>
      listResurrectionEventsQuery(context, input, repositories));
    const response = resurrectionListResponseSchema.parse({
      data: { ...page, items: page.items.map(toResurrectionView) },
      requestId,
    });
    return Response.json(response, {
      status: HTTP_STATUS.Ok,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function resolveResurrectionController(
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
    const input = parseInput(resolveResurrectionSchema, await readJsonBody(request));
    const event = await resolveResurrectionCommand(context, input, {
      unitOfWork: dependencies.resurrectionUnitOfWork,
      ids: dependencies.ids,
      clock: dependencies.clock,
    });
    const response = resurrectionCheckResponseSchema.parse({
      data: { items: [toResurrectionView(event)] },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toResurrectionView(event: ResurrectionEvent) {
  return {
    id: event.id,
    projectId: event.projectId,
    sourceId: event.sourceId,
    tombstoneId: event.tombstoneId,
    disposition: event.disposition,
    detectedAt: event.detectedAt,
    resolution: event.resolution,
    resolvedAt: event.resolvedAt,
  };
}
