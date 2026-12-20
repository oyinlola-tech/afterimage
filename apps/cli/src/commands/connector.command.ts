import { ConnectorCapability, ConnectorHealth, LIMITS, SystemKind, connectorCapabilitySchema, systemKindSchema } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

type ListOptions = { projectId?: string; limit?: string; offset?: string; json?: boolean };
type CreateOptions = { projectId?: string; name: string; kind: string; endpointRef: string; capability?: string[]; json?: boolean };
type InspectOptions = { projectId?: string; json?: boolean };

export async function testConnector(connectorId: string, options: { json?: boolean }): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.checkConnector({ connectorId });
  if (response.data.status !== ConnectorHealth.Reachable) process.exitCode = 1;
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Connector ${connectorId}: ${response.data.status} (${response.data.checkedAt})`);
}

export async function inspectConnector(connectorId: string, options: InspectOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  if (!projectId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.ProjectRequired);
  }
  const connector = await findConnector(client, projectId, connectorId);
  if (!connector) {
    throwCliError(CLI_ERROR_CODES.Runtime, CLI_ERROR_MESSAGES.ConnectorNotFound);
  }
  if (options.json) {
    console.log(JSON.stringify({ data: connector }));
    return;
  }
  console.log(`Connector: ${connector.name} (${connector.id})`);
  console.log(`System: ${connector.systemKind}`);
  console.log(`Endpoint reference: ${connector.endpointRef}`);
  console.log(`Declared operations: ${connector.capabilities.join(", ") || "none"}`);
  console.log(`Registered: ${connector.createdAt}`);
}

async function findConnector(
  client: Awaited<ReturnType<typeof createAuthenticatedClient>>["client"],
  projectId: string,
  connectorId: string,
) {
  let offset = 0;
  while (true) {
    const response = await client.listConnectors({
      projectId,
      limit: LIMITS.pageSizeMax,
      offset,
    });
    const connector = response.data.items.find((item) => item.id === connectorId);
    if (connector) return connector;
    if (response.data.items.length === 0) return null;
    offset += response.data.items.length;
    if (offset >= response.data.total) return null;
  }
}

export async function listConnectors(options: ListOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  if (!projectId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.ProjectRequired);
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
    console.log(`${connector.id}\t${connector.name}\t${connector.systemKind}\t${connector.capabilities.join(",") || "none"}\t${connector.endpointRef}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} connectors.`);
}

export async function createConnector(options: CreateOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  if (!projectId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.ProjectRequired);
  }
  const response = await client.registerConnector({
    projectId,
    name: options.name,
    systemKind: systemKindSchema.parse(options.kind),
    endpointRef: options.endpointRef,
    capabilities: (options.capability ?? []).map((capability) => connectorCapabilitySchema.parse(capability)),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Registered connector ${response.data.name} (${response.data.id}).`);
}

export const connectorKinds = Object.values(SystemKind);
export const connectorCapabilities = Object.values(ConnectorCapability);
