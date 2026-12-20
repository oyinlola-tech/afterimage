import { createAuthenticatedClient } from "../lib/apiClient";

type Options = { json?: boolean };

export async function runVerification(deletionId: string, options: Options): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.runVerification({ deletionId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Verification run ${response.data.id}: ${response.data.status}.`);
  for (const check of response.data.checks) {
    console.log(`${check.verdict}\tartifact=${check.artifactId}\toutcome=${check.outcome}`);
  }
}

export async function getVerificationRun(runId: string, options: Options): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getVerificationRun({ id: runId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Verification run ${response.data.id}: ${response.data.status}.`);
  for (const check of response.data.checks) {
    console.log(`${check.verdict}\tartifact=${check.artifactId}\toutcome=${check.outcome}`);
  }
}

export async function listVerificationRuns(options: {
  projectId: string;
  limit?: string;
  offset?: string;
  json?: boolean;
}): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.listVerificationRuns({
    projectId: options.projectId,
    ...(options.limit ? { limit: Number(options.limit) } : {}),
    ...(options.offset ? { offset: Number(options.offset) } : {}),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (response.data.items.length === 0) {
    console.log("No verification runs found.");
    return;
  }
  for (const run of response.data.items) {
    console.log(`${run.startedAt}\t${run.status}\t${run.id}\tdeletion=${run.deletionId}\tchecks=${run.checks.length}`);
  }
  console.log(`Showing ${response.data.items.length} of ${response.data.total} run(s).`);
}
