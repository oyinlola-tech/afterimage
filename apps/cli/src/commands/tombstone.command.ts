import { listTombstones } from "@afterimage/sdk";
import { createAuthenticatedClient } from "../lib/apiClient";

type ListOptions = { projectId: string; limit?: string; offset?: string; json?: boolean };

export async function listProjectTombstones(options: ListOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await listTombstones(client, {
    projectId: options.projectId,
    limit: options.limit,
    offset: options.offset,
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  for (const tombstone of response.data.items) {
    console.log(`${tombstone.id}\tsource=${tombstone.sourceId}\tcreated=${tombstone.createdAt}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} tombstone(s).`);
}
