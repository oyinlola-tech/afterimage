import { AfterimageClient } from "@afterimage/sdk";
import { loadConfig } from "../config/cli.config";
import { CLI_RUNTIME } from "../constants";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

type OutputOptions = { json?: boolean };

export async function showStatus(options: OutputOptions): Promise<void> {
  const config = await loadConfig();
  const client = new AfterimageClient({
    baseUrl: config.apiUrl,
    getAccessToken: async () => process.env.AFTERIMAGE_TOKEN ?? null,
  });
  const status = await client.getStatus();
  if (options.json) console.log(JSON.stringify(status));
  else console.log(`${status.data.service}: ${status.data.status} (${config.apiUrl})`);
}

export async function runDoctor(options: OutputOptions): Promise<void> {
  const major = Number(process.versions.node.split(".")[0]);
  if (major < CLI_RUNTIME.minimumNodeMajor) throwCliError(CLI_ERROR_CODES.Runtime, CLI_ERROR_MESSAGES.NodeVersion);
  await showStatus(options);
}
