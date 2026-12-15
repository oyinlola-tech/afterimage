import { createAuthenticatedClient } from "../lib/apiClient";

type RequestOptions = { reason: string; idempotencyKey: string; json?: boolean };
type ShowOptions = { json?: boolean };

export async function requestDeletion(sourceId: string, options: RequestOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.requestDeletion({
    sourceId,
    reason: options.reason,
    idempotencyKey: options.idempotencyKey,
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Created deletion request ${response.data.id} (${response.data.status}).`);
  console.log(`Recorded scope: ${response.data.artifactIds.length} source/artifact identifiers.`);
}

export async function showDeletion(deletionId: string, options: ShowOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getDeletion({ deletionId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Deletion request: ${response.data.id}`);
  console.log(`Status: ${response.data.status}`);
  console.log(`Recorded scope: ${response.data.artifactIds.length} source/artifact identifiers.`);
  console.log(`Verification checks recorded: ${response.data.checks.length}.`);
}
