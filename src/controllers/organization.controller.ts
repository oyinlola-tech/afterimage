import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import {
  organizationListResponseSchema,
  organizationResponseSchema,
} from "@afterimage/contracts";
import { createOrganizationCommand, listOrganizationsQuery } from "../services/organizations";
import { authenticateUserMiddleware } from "../middlewares";
import type { FeatureRouteDependencies } from "../interfaces";
import { featureApiUnavailable } from "../errors";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function createOrganizationController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const user = await authenticateUserMiddleware(request.headers, dependencies.authenticator);
    const unit = dependencies.organizationUnitOfWork;
    if (!unit) throw featureApiUnavailable();
    const data = await createOrganizationCommand(
      { userId: user.userId, requestId },
      await readJsonBody(request),
      { organizationUnitOfWork: unit, ids: dependencies.ids, clock: dependencies.clock },
    );
    const body = organizationResponseSchema.parse({ data, requestId });
    return Response.json(body, {
      status: HTTP_STATUS.Created,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function listOrganizationsController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const user = await authenticateUserMiddleware(request.headers, dependencies.authenticator);
    const unit = dependencies.organizationUnitOfWork;
    if (!unit) throw featureApiUnavailable();
    const items = await listOrganizationsQuery({ userId: user.userId, requestId }, unit);
    const body = organizationListResponseSchema.parse({
      data: { items: items.map(({ organization, role }) => ({ ...organization, role })) },
      requestId,
    });
    return Response.json(body, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}
