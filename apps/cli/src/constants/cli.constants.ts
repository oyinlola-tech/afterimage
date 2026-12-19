export const CLI_RUNTIME = { minimumNodeMajor: 24 } as const;

export const CLI_AUTH = {
  callbackHost: "127.0.0.1",
  callbackOriginProtocol: "http:",
  callbackPath: "/oauth/callback",
  callbackTimeoutMilliseconds: 300_000,
  applicationDirectory: "afterimage",
  tokenFilename: "credentials.json",
  scopes: ["openid", "email"],
  requestTimeoutMilliseconds: 10_000,
} as const;
