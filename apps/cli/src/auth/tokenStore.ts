import { chmod, lstat, mkdir, readFile, realpath, rename, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "@afterimage/contracts";
import { CLI_AUTH } from "../constants";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";
import type { OAuthTokens } from "./oauthPkce";

const tokenSchema = z.strictObject({
  accessToken: z.string().min(1),
  expiresAt: z.number().int().positive(),
});

export function getTokenStorePath(
  homeDirectory = homedir(),
  environment: NodeJS.ProcessEnv = process.env,
  platform = process.platform,
): string {
  const directory = platform === "win32"
    ? environment.LOCALAPPDATA ?? join(homeDirectory, "AppData", "Local")
    : platform === "darwin"
      ? join(homeDirectory, "Library", "Application Support")
      : environment.XDG_CONFIG_HOME ?? join(homeDirectory, ".config");
  return join(directory, CLI_AUTH.applicationDirectory, CLI_AUTH.tokenFilename);
}

export async function saveTokens(tokens: OAuthTokens, path = getTokenStorePath()): Promise<void> {
  const directory = dirname(path);
  await mkdir(directory, { recursive: true, mode: 0o700 });
  await validateTokenDirectory(directory, true);
  await rejectSymlink(path);
  const temporaryPath = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporaryPath, `${JSON.stringify(tokenSchema.parse(tokens))}\n`, {
      flag: "wx",
      mode: 0o600,
    });
    if (process.platform !== "win32") await chmod(temporaryPath, 0o600);
    await rename(temporaryPath, path);
  } finally {
    await rm(temporaryPath, { force: true });
  }
}

export async function loadTokens(path = getTokenStorePath()): Promise<OAuthTokens | null> {
  if (!await validateTokenDirectory(dirname(path), false)) return null;
  const stats = await lstat(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!stats) return null;
  const hasUnsafePermissions = process.platform !== "win32" && (stats.mode & 0o077) !== 0;
  if (stats.isSymbolicLink() || !stats.isFile() || hasUnsafePermissions || !isOwnedByCurrentUser(stats.uid)) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.StoredTokenInvalid);
  }
  const contents = await readFile(path, "utf8").catch(() => null);
  let data: unknown;
  try {
    data = contents === null ? null : JSON.parse(contents);
  } catch {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.StoredTokenInvalid);
  }
  const parsed = tokenSchema.safeParse(data);
  if (!parsed.success) throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.StoredTokenInvalid);
  if (parsed.data.expiresAt <= Date.now()) {
    throwCliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.StoredTokenExpired);
  }
  return parsed.data;
}

export async function clearTokens(path = getTokenStorePath()): Promise<boolean> {
  if (!await validateTokenDirectory(dirname(path), false)) return false;
  const stats = await lstat(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!stats) return false;
  if (stats.isSymbolicLink() || !stats.isFile()) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.StoredTokenInvalid);
  }
  await rm(path);
  return true;
}

function isOwnedByCurrentUser(ownerId: number): boolean {
  return typeof process.getuid !== "function" || process.getuid() === ownerId;
}

async function validateTokenDirectory(path: string, createPrivate: boolean): Promise<boolean> {
  const stats = await lstat(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!stats) return false;
  const resolvedPath = await realpath(path);
  const isWindows = process.platform === "win32";
  const hasUnsafePermissions = !isWindows && (stats.mode & 0o077) !== 0;
  if (
    !stats.isDirectory()
    || stats.isSymbolicLink()
    || (!isWindows && resolve(path) !== resolvedPath)
    || !isOwnedByCurrentUser(stats.uid)
    || (!createPrivate && hasUnsafePermissions)
  ) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.StoredTokenInvalid);
  }
  if (createPrivate && !isWindows) await chmod(path, 0o700);
  return true;
}

async function rejectSymlink(path: string): Promise<void> {
  const stats = await lstat(path).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (stats?.isSymbolicLink() || (stats && !stats.isFile())) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.StoredTokenInvalid);
  }
}
