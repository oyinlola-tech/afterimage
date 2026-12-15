import { cancel, confirm, intro, isCancel, outro, text } from "@clack/prompts";
import { access } from "node:fs/promises";
import { dirname } from "node:path";
import { mkdir } from "node:fs/promises";
import { getConfigPath, saveConfig, type CliConfig } from "../config/cli.config";
import { CLI_ERROR_MESSAGES } from "../constants";
import { CLI_ERROR_CODES, throwCliError } from "../errors";

type InitOptions = { apiUrl?: string; organizationId?: string; projectName?: string; projectId?: string; force?: boolean };

export async function initializeProject(options: InitOptions): Promise<string> {
  const path = getConfigPath();
  const exists = await access(path).then(() => true, () => false);
  let replace = Boolean(options.force);
  if (exists && !options.force) {
    if (!process.stdin.isTTY) throwCliError(CLI_ERROR_CODES.Configuration, `${path} ${CLI_ERROR_MESSAGES.ConfigExists}`);
    const overwrite = await confirm({ message: `${path} exists. Replace it?` });
    if (isCancel(overwrite) || !overwrite) {
      cancel("Initialization cancelled");
      return path;
    }
    replace = true;
  }

  const config = await collectConfig(options);
  await mkdir(dirname(path), { recursive: true });
  await saveConfig(path, config, replace);
  outro(`Wrote ${path}`);
  return path;
}

async function collectConfig(options: InitOptions): Promise<CliConfig> {
  if (options.apiUrl && options.projectName) {
    return {
      version: 1,
      apiUrl: options.apiUrl,
      ...(options.organizationId ? { organizationId: options.organizationId } : {}),
      project: { name: options.projectName, ...(options.projectId ? { id: options.projectId } : {}) },
    };
  }
  if (!process.stdin.isTTY) throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.NonInteractiveInit);
  intro("Configure Afterimage for this project");
  const apiUrl = options.apiUrl ?? process.env.AFTERIMAGE_API_URL
    ?? await text({ message: "Afterimage API URL" });
  const projectName = options.projectName ?? await text({ message: "Project name" });
  if (isCancel(apiUrl) || isCancel(projectName)) {
    cancel("Initialization cancelled");
    throwCliError(CLI_ERROR_CODES.Cancelled, CLI_ERROR_MESSAGES.InitializationCancelled);
  }
  return {
    version: 1,
    apiUrl: String(apiUrl),
    ...(options.organizationId ? { organizationId: options.organizationId } : {}),
    project: { name: String(projectName) },
  };
}
