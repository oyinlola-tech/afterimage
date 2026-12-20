import { createAuthenticatedClient } from "../lib/apiClient";
import { confirmDestructiveAction } from "../lib/confirmDestructiveAction";

type RequestOptions = { reason: string; idempotencyKey: string; yes?: boolean; json?: boolean };
type ShowOptions = { json?: boolean };
type ListOptions = { projectId: string; limit?: string; offset?: string; json?: boolean };

export async function listDeletions(options: ListOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.listDeletions({
    projectId: options.projectId,
    limit: options.limit,
    offset: options.offset,
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  for (const deletion of response.data.items) {
    console.log(
      `${deletion.id}\t${deletion.status}\tsource=${deletion.sourceId}\trequested=${deletion.requestedAt}`,
    );
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} deletion request(s).`);
}

export async function requestDeletion(sourceId: string, options: RequestOptions): Promise<void> {
  await confirmDestructiveAction(
    `Record a deletion request and tombstone for source ${sourceId}?`,
    Boolean(options.yes),
  );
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
  console.log(`Deletion request ${response.data.id} (${response.data.status}).`);
  console.log(`Recorded scope: ${response.data.artifactIds.length} source/artifact identifiers.`);
}

export async function previewDeletionScope(sourceId: string, options: ShowOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.previewDeletionScope({ sourceId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`${response.data.source.name} (${response.data.source.externalRef})`);
  for (const artifact of response.data.artifacts) {
    console.log(`${artifact.kind}\t${artifact.locator}\t${artifact.id}`);
  }
  console.log(`Known scope: ${response.data.artifactIds.length} source/artifact record(s).`);
  if (response.data.blockedReason) console.log(`Request blocked: ${response.data.blockedReason}.`);
  console.log("Only registered descendants are included; the API recalculates scope when a request is recorded.");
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

export async function executeDeletion(deletionId: string, options: {
  idempotencyKey: string;
  scopeKey?: string[];
  yes?: boolean;
  json?: boolean;
}): Promise<void> {
  await confirmDestructiveAction(
    `Queue deletion operations for request ${deletionId}?`,
    Boolean(options.yes),
  );
  const { client } = await createAuthenticatedClient();
  const response = await client.executeDeletion({
    deletionId,
    idempotencyKey: options.idempotencyKey,
    ...(options.scopeKey ? { scopeKeys: options.scopeKey } : {}),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Execution attempts recorded for ${deletionId}; request status: ${response.data.status}.`);
  for (const attempt of response.data.items) {
    console.log(`${attempt.result}\tconnector=${attempt.connectorId}\tscope=${attempt.scopeKey}\tattempt=${attempt.attemptNumber}`);
  }
}

export async function showDeletionAttempts(deletionId: string, options: ShowOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getDeletionExecution({ deletionId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (!response.data.items.length) {
    console.log(`No execution attempts recorded for ${deletionId}.`);
    return;
  }
  for (const attempt of response.data.items) {
    const jobState = attempt.job ? `${attempt.job.status} (claims=${attempt.job.claimCount})` : "job unavailable";
    console.log(
      `${attempt.result}\t${attempt.retryState}\tjob=${jobState}\tconnector=${attempt.connectorId}\tscope=${attempt.scopeKey}\tattempt=${attempt.attemptNumber}`,
    );
  }
}
