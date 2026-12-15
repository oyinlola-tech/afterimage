export const CLI_ERROR_MESSAGES = {
  Unexpected: "Unexpected CLI error",
  OrganizationRequired: "Set organizationId with afterimage init or AFTERIMAGE_ORGANIZATION_ID",
  AccessTokenRequired: "Set AFTERIMAGE_TOKEN to a short-lived Cognito access token",
  InvalidConfig: "Invalid Afterimage configuration at",
  SymbolicConfig: "Refusing to write configuration through a symbolic link",
  NodeVersion: "Afterimage CLI requires Node.js 24 or newer",
  ConfigExists: "already exists; use --force to replace it",
  NonInteractiveInit: "Non-interactive init requires --api-url and --project-name",
  InitializationCancelled: "Initialization cancelled",
  ConnectorProjectRequired: "Set --project-id or configure a default project with afterimage init",
} as const;

export const CLI_RUNTIME = { minimumNodeMajor: 24 } as const;
