import { createHash } from "node:crypto";
import { chmod, lstat, mkdtemp, rm, symlink } from "node:fs/promises";
import { platform, tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildAuthorizationUrl,
  createPkceChallenge,
  loadTokens,
  saveTokens,
} from "../../apps/cli/src/auth";

const temporaryDirectories: string[] = [];

async function createTokenPath(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "afterimage-token-"));
  temporaryDirectories.push(directory);
  return join(directory, "credentials.json");
}

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true })));
});

describe("CLI Cognito PKCE setup", () => {
  it("creates an S256 challenge that matches its verifier", () => {
    const { verifier, challenge } = createPkceChallenge();
    const expected = createHash("sha256").update(verifier).digest("base64url");
    expect(verifier.length).toBeGreaterThanOrEqual(43);
    expect(challenge).toBe(expected);
  });

  it("builds an authorization-code request without a client secret", () => {
    const url = new URL(buildAuthorizationUrl(
      { domain: "https://login.example.test", clientId: "public-client" },
      "http://127.0.0.1:45123/oauth/callback",
      "synthetic-state",
      "synthetic-challenge",
    ));
    expect(url.pathname).toBe("/oauth2/authorize");
    expect(url.searchParams.get("response_type")).toBe("code");
    expect(url.searchParams.get("code_challenge_method")).toBe("S256");
    expect(url.searchParams.get("redirect_uri")).toBe("http://127.0.0.1:45123/oauth/callback");
    expect(url.searchParams.has("client_secret")).toBe(false);
  });

  it("writes short-lived credentials with owner-only permissions", async () => {
    const path = await createTokenPath();
    const credentials = { accessToken: "synthetic-access-token", expiresAt: Date.now() + 60_000 };
    await saveTokens(credentials, path);
    expect((await lstat(path)).mode & 0o777).toBe(0o600);
    await expect(loadTokens(path)).resolves.toEqual(credentials);
  });

  it("rejects credentials with broad POSIX permissions", async () => {
    if (platform() === "win32") return;
    const path = await createTokenPath();
    await saveTokens({ accessToken: "synthetic-access-token", expiresAt: Date.now() + 60_000 }, path);
    await chmod(path, 0o644);
    await expect(loadTokens(path)).rejects.toThrow("Stored Afterimage credentials are invalid");
  });

  it.skipIf(platform() === "win32")("does not read credentials through a symbolic link", async () => {
    const path = await createTokenPath();
    const linkedPath = `${path}.link`;
    await saveTokens({ accessToken: "synthetic-access-token", expiresAt: Date.now() + 60_000 }, path);
    await symlink(path, linkedPath);
    await expect(loadTokens(linkedPath)).rejects.toThrow("Stored Afterimage credentials are invalid");
  });

  it("rejects expired access tokens", async () => {
    const path = await createTokenPath();
    await saveTokens({ accessToken: "synthetic-access-token", expiresAt: Date.now() - 1 }, path);
    await expect(loadTokens(path)).rejects.toThrow("Your Afterimage sign-in expired");
  });
});
