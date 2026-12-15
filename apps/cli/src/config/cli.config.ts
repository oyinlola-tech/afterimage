import { chmod, lstat, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "@afterimage/contracts";
import { CLI_ERROR_MESSAGES } from "../constants";
import { CLI_ERROR_CODES, throwCliError } from "../errors";

export const configSchema = z.strictObject({
  version: z.literal(1),
  apiUrl: z.url().refine((value) => ["http:", "https:"].includes(new URL(value).protocol)),
  organizationId: z.uuid().optional(),
  project: z.strictObject({ name: z.string().trim().min(1).max(120), id: z.uuid().optional() }),
});
export type CliConfig = z.infer<typeof configSchema>;

export function getConfigPath(environment: NodeJS.ProcessEnv = process.env): string {
  return resolve(environment.AFTERIMAGE_CONFIG ?? "afterimage.config.json");
}

export async function loadConfig(environment: NodeJS.ProcessEnv = process.env): Promise<CliConfig> {
  const path = getConfigPath(environment);
  const contents = await readFile(path, "utf8");
  const parsed = configSchema.safeParse(JSON.parse(contents));
  if (!parsed.success) throwCliError(CLI_ERROR_CODES.Configuration, `${CLI_ERROR_MESSAGES.InvalidConfig} ${path}`);
  return configSchema.parse({
    ...parsed.data,
    apiUrl: environment.AFTERIMAGE_API_URL ?? parsed.data.apiUrl,
    organizationId: environment.AFTERIMAGE_ORGANIZATION_ID ?? parsed.data.organizationId,
  });
}

export async function saveConfig(path: string, config: CliConfig, force = false): Promise<void> {
  const validated = configSchema.parse(config);
  const details = await lstat(path).catch(() => null);
  if (details?.isSymbolicLink()) throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.SymbolicConfig);
  await writeFile(path, `${JSON.stringify(validated, null, 2)}\n`, {
    flag: force ? "w" : "wx",
    mode: 0o600,
  });
  await chmod(path, 0o600);
}
