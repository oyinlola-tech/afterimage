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
