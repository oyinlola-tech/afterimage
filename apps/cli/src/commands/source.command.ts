import { fingerprintDigestSchema, LIMITS, ResourceStatus } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

type ListOptions = { limit?: string; offset?: string; projectId?: string; json?: boolean };
type RegisterOptions = {
  projectId?: string;
  connectorId: string;
  name: string;
  externalRef: string;
  fingerprintDigest: string;
  json?: boolean;
};

export async function registerSource(options: RegisterOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  if (!projectId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.ProjectRequired);
  }
  const response = await client.registerSource({
    projectId,
    connectorId: options.connectorId,
    name: options.name,
    externalRef: options.externalRef,
    fingerprintDigest: fingerprintDigestSchema.parse(options.fingerprintDigest),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Registered source ${response.data.name} (${response.data.id}). Source contents were not uploaded.`);
}

export async function listSources(options: ListOptions): Promise<void> {
  const { client, config } = await createAuthenticatedClient();
  const projectId = options.projectId ?? config.project.id;
  const response = await client.listSources({
    ...(projectId ? { projectId } : {}),
    limit: options.limit === undefined ? LIMITS.pageSizeDefault : Number(options.limit),
    offset: options.offset === undefined ? 0 : Number(options.offset),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (response.data.items.length === 0) {
    console.log("No sources found.");
    return;
  }
  for (const source of response.data.items) {
    const state = source.legalHold
      ? ResourceStatus.LegalHold
      : source.deletedAt
        ? ResourceStatus.Deleted
        : ResourceStatus.Active;
    console.log(`${source.id}\t${source.name}\t${source.externalRef}\t${state}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} sources.`);
}

export async function setSourceLegalHold(sourceId: string, options: { held: boolean; json?: boolean }): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.setSourceLegalHold({ sourceId, held: options.held });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Source ${response.data.id}: legal hold ${response.data.legalHold ? "enabled" : "released"}.`);
}
