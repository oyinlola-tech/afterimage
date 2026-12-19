import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createServer, type Server } from "node:http";
import { spawn } from "node:child_process";
import { z } from "@afterimage/contracts";
import { CLI_AUTH } from "../constants";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, CliError, throwCliError } from "../errors";
import type { CognitoOAuthConfiguration } from "../config";

export type OAuthTokens = { accessToken: string; expiresAt: number };
export type PkceChallenge = { verifier: string; challenge: string };

export async function signInWithCognito(
  configuration: CognitoOAuthConfiguration,
): Promise<OAuthTokens> {
  const pkce = createPkceChallenge();
  const state = randomBytes(32).toString("base64url");
  const server = createServer();
  const listening = listenForCallback(server, state);
  try {
    const redirectUri = await startCallbackServer(server);
    const authorizationUrl = buildAuthorizationUrl(configuration, redirectUri, state, pkce.challenge);
    if (!openBrowser(authorizationUrl)) {
      console.log(`Open this URL to sign in:\n${authorizationUrl}`);
    }
    const code = await withTimeout(listening, CLI_AUTH.callbackTimeoutMilliseconds);
    return await exchangeAuthorizationCode(configuration, redirectUri, code, pkce.verifier);
  } finally {
    if (server.listening) server.close();
  }
}

export function createPkceChallenge(): PkceChallenge {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { verifier, challenge };
}

export function buildAuthorizationUrl(
  configuration: CognitoOAuthConfiguration,
  redirectUri: string,
  state: string,
  challenge: string,
): string {
  const url = new URL("/oauth2/authorize", configuration.domain);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: configuration.clientId,
    redirect_uri: redirectUri,
    scope: CLI_AUTH.scopes.join(" "),
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();
  return url.toString();
}

function listenForCallback(server: Server, expectedState: string): Promise<string> {
  return new Promise((resolve, reject) => {
    server.on("request", (request, response) => {
      const url = new URL(
        request.url ?? "/",
        `${CLI_AUTH.callbackOriginProtocol}//${CLI_AUTH.callbackHost}`,
      );
      if (request.method !== "GET" || url.pathname !== CLI_AUTH.callbackPath) {
        response.writeHead(404).end();
        return;
      }
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      if (!state || !equalState(state, expectedState)) {
        response.writeHead(400, callbackHeaders()).end("Invalid sign-in response. Return to the CLI.");
        return;
      }
      if (url.searchParams.has("error") || !code) {
        response.writeHead(400, callbackHeaders()).end("Sign-in was not completed. Return to the CLI and try again.");
        reject(new CliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.CognitoCallbackFailed));
        return;
      }
      response.writeHead(200, callbackHeaders()).end("Sign-in complete. You can close this browser tab.");
      resolve(code);
    });
  });
}

function startCallbackServer(server: Server): Promise<string> {
  return new Promise((resolve, reject) => {
    server.once("error", () => reject(new CliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.CognitoCallbackFailed)));
    server.listen(0, CLI_AUTH.callbackHost, () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new CliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.CognitoCallbackFailed));
        return;
      }
      resolve(`${CLI_AUTH.callbackOriginProtocol}//${CLI_AUTH.callbackHost}:${address.port}${CLI_AUTH.callbackPath}`);
    });
  });
}

async function exchangeAuthorizationCode(
  configuration: CognitoOAuthConfiguration,
  redirectUri: string,
  code: string,
  verifier: string,
): Promise<OAuthTokens> {
  const response = await fetch(new URL("/oauth2/token", configuration.domain), {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: configuration.clientId,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
    signal: AbortSignal.timeout(CLI_AUTH.requestTimeoutMilliseconds),
  }).catch(() => null);
  if (!response?.ok) throwCliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.CognitoTokenExchangeFailed);
  const payload = await response.json().catch(() => null);
  const parsed = tokenResponseSchema.safeParse(payload);
  if (!parsed.success || parsed.data.token_type.toLowerCase() !== "bearer") {
    throwCliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.CognitoTokenExchangeFailed);
  }
  return { accessToken: parsed.data.access_token, expiresAt: Date.now() + parsed.data.expires_in * 1000 };
}

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  token_type: z.string().min(1),
});

function openBrowser(url: string): boolean {
  const command = process.platform === "darwin"
    ? "open"
    : process.platform === "win32"
      ? "powershell.exe"
      : "xdg-open";
  const arguments_ = process.platform === "win32"
    ? ["-NoProfile", "-NonInteractive", "-Command", `Start-Process -LiteralPath '${url.replaceAll("'", "''")}'`]
    : [url];
  try {
    const child = spawn(command, arguments_, { detached: true, stdio: "ignore" });
    let fallbackShown = false;
    const showFallback = () => {
      if (fallbackShown) return;
      fallbackShown = true;
      console.error(`Open this URL to sign in:\n${url}`);
    };
    child.once("error", showFallback);
    child.once("close", (exitCode) => {
      if (exitCode !== 0) showFallback();
    });
    child.unref();
    return true;
  } catch {
    return false;
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMilliseconds: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new CliError(
      CLI_ERROR_CODES.Authentication,
      CLI_ERROR_MESSAGES.CognitoCallbackFailed,
    )), timeoutMilliseconds);
    promise.then(resolve, reject).finally(() => clearTimeout(timeout));
  });
}

function equalState(actual: string, expected: string): boolean {
  const actualBytes = Buffer.from(actual);
  const expectedBytes = Buffer.from(expected);
  return actualBytes.length === expectedBytes.length && timingSafeEqual(actualBytes, expectedBytes);
}

function callbackHeaders(): Record<string, string> {
  return {
    "cache-control": "no-store",
    "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
    "content-type": "text/plain; charset=utf-8",
    "x-content-type-options": "nosniff",
  };
}
