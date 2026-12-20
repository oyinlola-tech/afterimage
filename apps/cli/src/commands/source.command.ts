import { LIMITS, ResourceStatus } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";

type ListOptions = { limit?: string; offset?: string; projectId?: string; json?: boolean };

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
