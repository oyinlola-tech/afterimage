import { createAuthenticatedClient } from "../lib/apiClient";

type CheckOptions = { projectId: string; fingerprintDigest: string[]; json?: boolean };
type ListOptions = { projectId: string; limit?: string; offset?: string; json?: boolean };

export async function checkResurrections(options: CheckOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.checkResurrections({
    projectId: options.projectId,
    fingerprintDigests: options.fingerprintDigest,
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Detected ${response.data.items.length} matching resurrection event(s).`);
  for (const event of response.data.items) {
    console.log(`${event.id}\tsource=${event.sourceId}\tdetected=${event.detectedAt}`);
  }
}

export async function listResurrections(options: ListOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.listResurrections({
    projectId: options.projectId,
    limit: options.limit === undefined ? undefined : Number(options.limit),
    offset: options.offset === undefined ? undefined : Number(options.offset),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  for (const event of response.data.items) {
    console.log(`${event.id}\tsource=${event.sourceId}\tdetected=${event.detectedAt}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} event(s).`);
}
