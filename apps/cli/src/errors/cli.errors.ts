export const CLI_ERROR_MESSAGES = {
  Unexpected: "Unexpected CLI error",
  OrganizationRequired: "Set organizationId with afterimage init or AFTERIMAGE_ORGANIZATION_ID",
  AccessTokenRequired: "Run afterimage auth login or set AFTERIMAGE_TOKEN to a short-lived Cognito access token",
  CognitoOAuthConfiguration: "Set AFTERIMAGE_COGNITO_DOMAIN and AFTERIMAGE_COGNITO_CLIENT_ID to enable browser login",
  CognitoCallbackFailed: "Cognito sign-in was not completed; run afterimage auth login again",
  CognitoTokenExchangeFailed: "Cognito could not complete the authorization code exchange",
  StoredTokenInvalid: "Stored Afterimage credentials are invalid; run afterimage auth login again",
  StoredTokenExpired: "Your Afterimage sign-in expired; run afterimage auth login again",
  NotSignedIn: "No stored Afterimage sign-in was found",
  LocalSignOut: "Local credentials were removed; the issued access token expires on its own",
  InvalidConfig: "Invalid Afterimage configuration at",
  InvalidEmbeddingFile: "Embedding file must be a JSON vector within the API request size limit",
  SymbolicConfig: "Refusing to write configuration through a symbolic link",
  NodeVersion: "Afterimage CLI requires Node.js 24 or newer",
  ConfigExists: "already exists; use --force to replace it",
  NonInteractiveInit: "Non-interactive init requires --api-url and --project-name",
  InitializationCancelled: "Initialization cancelled",
  ProjectRequired: "Set --project-id or configure a default project with afterimage init",
  ConnectorNotFound: "Connector was not found in the selected project",
  DestructiveConfirmationRequired: "Refusing deletion without an interactive confirmation; pass --yes to confirm",
  DestructiveActionCancelled: "Deletion operation cancelled",
  DemoGraphInvalid: "The synthetic demo graph contains an unknown parent artifact",
} as const;

export const CLI_ERROR_CODES = {
  Unexpected: "cli_error",
  Configuration: "configuration_error",
  Authentication: "authentication_error",
  Runtime: "runtime_error",
  Cancelled: "cancelled",
} as const;

export type CliErrorCode = (typeof CLI_ERROR_CODES)[keyof typeof CLI_ERROR_CODES];

export class CliError extends Error {
  constructor(readonly code: CliErrorCode, message: string) {
    super(message);
    this.name = "CliError";
  }
}

export function throwCliError(code: CliErrorCode, message: string): never {
  throw new CliError(code, message);
}
