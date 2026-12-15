import { HEADERS, HTTP_STATUS } from "../../packages/contracts/src/constants";
import { connectorListResponseSchema, connectorResponseSchema } from "../../packages/contracts/src/schemas";
import type { ConnectorView } from "../../packages/contracts/src/types";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import type { FeatureRouteDependencies } from "../interfaces";
import { listConnectorsQuery, registerConnectorCommand } from "../services/connectors";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function registerConnectorController(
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
    const connector = await registerConnectorCommand(context, await readJsonBody(request), dependencies);
    const response = connectorResponseSchema.parse({ data: toConnectorView(connector), requestId });
    return Response.json(response, { status: HTTP_STATUS.Created, headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function listConnectorsController(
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
    const page = await listConnectorsQuery(context, query, dependencies);
    const response = connectorListResponseSchema.parse({
      data: { ...page, items: page.items.map(toConnectorView) },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toConnectorView(connector: {
  id: string;
  projectId: string;
  name: string;
  systemKind: ConnectorView["systemKind"];
  endpointRef: string;
  createdAt: string;
}): ConnectorView {
  return {
    id: connector.id,
    projectId: connector.projectId,
    name: connector.name,
    systemKind: connector.systemKind,
    endpointRef: connector.endpointRef,
    createdAt: connector.createdAt,
  };
}
