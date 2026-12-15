import { LIMITS, SystemKind, systemKindSchema } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";
import { CLI_ERROR_MESSAGES } from "../constants";
import { CLI_ERROR_CODES, throwCliError } from "../errors";

type ListOptions = { projectId?: string; limit?: string; offset?: string; json?: boolean };
type CreateOptions = { projectId?: string; name: string; kind: string; endpointRef: string; json?: boolean };

export async function listConnectors(options: ListOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  if (!projectId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.ConnectorProjectRequired);
  }
  const response = await client.listConnectors({
    projectId,
    limit: options.limit === undefined ? LIMITS.pageSizeDefault : Number(options.limit),
    offset: options.offset === undefined ? 0 : Number(options.offset),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (response.data.items.length === 0) {
    console.log("No connectors found.");
    return;
  }
  for (const connector of response.data.items) {
    console.log(`${connector.id}\t${connector.name}\t${connector.systemKind}\t${connector.endpointRef}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} connectors.`);
}

export async function createConnector(options: CreateOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  if (!projectId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.ConnectorProjectRequired);
  }
  const response = await client.registerConnector({
    projectId,
    name: options.name,
    systemKind: systemKindSchema.parse(options.kind),
    endpointRef: options.endpointRef,
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Registered connector ${response.data.name} (${response.data.id}).`);
}

export const connectorKinds = Object.values(SystemKind);
