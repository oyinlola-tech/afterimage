import { createAuthenticatedClient } from "../lib/apiClient";
import { resolveResurrectionSchema } from "@afterimage/contracts";
import { confirmDestructiveAction } from "../lib/confirmDestructiveAction";

type CheckOptions = { projectId: string; fingerprintDigest: string[]; json?: boolean };
type ListOptions = { projectId: string; limit?: string; offset?: string; json?: boolean };
type ResolveOptions = { resolution: string; yes?: boolean; json?: boolean };

export async function resolveResurrection(eventId: string, options: ResolveOptions): Promise<void> {
  const input = resolveResurrectionSchema.parse({ eventId, resolution: options.resolution });
  await confirmDestructiveAction("Record this resurrection classification? This cannot be changed.", Boolean(options.yes));
  const { client } = await createAuthenticatedClient();
  const response = await client.resolveResurrection(input);
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  const event = response.data.items[0];
  if (event) console.log(`${event.id}\tresolution=${event.resolution}\tresolved=${event.resolvedAt}`);
}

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
    console.log(`${event.id}\tsource=${event.sourceId}\tdetected=${event.detectedAt}\tresolution=${event.resolution ?? "pending"}`);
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
    console.log(`${event.id}\tsource=${event.sourceId}\tdetected=${event.detectedAt}\tresolution=${event.resolution ?? "pending"}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} event(s).`);
}
