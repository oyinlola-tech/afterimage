# CLI architecture

The `afterimage` executable lives in `apps/cli`. It is a client of the shared `@afterimage/sdk` package and must use the same `/api/v1` contracts and server-side business rules as the dashboard. It must never access PostgreSQL directly.

## Current implementation

The package currently provides:

- `init` to write a Zod-validated project configuration with restrictive file permissions.
- `status` to call the unauthenticated API status route.
- `doctor` to check the Node.js version, configuration, and status route.
- `sources list` to read the authenticated source inventory through `@afterimage/sdk`, with project filtering and human-readable or JSON output.
- `project list` and `project create` to manage project records through the same SDK and organization context.
- `connectors list` and `connectors create` to manage non-secret endpoint references through the same SDK. These commands do not test provider connectivity or perform discovery.
- `lineage show <source-id>` and `lineage record <source-id>` to read or extend the registered artifact graph through the same API. Artifact locators are references only; contents are never uploaded through these commands.
- `deletion request <source-id>` and `deletion get <deletion-id>` to create and inspect a scoped request and tombstone. These commands record intent only; they do not execute provider operations or verify deletion.
- Human-readable and JSON status and source-list output.

The CLI has no login flow, OAuth PKCE, or token persistence. Authenticated project and source commands currently read a short-lived Cognito access token from `AFTERIMAGE_TOKEN`; they never write the token to project config. These commands and config have not been verified by a GitHub Actions run. The status endpoint reports API availability only; it does not report database or provider readiness.

## Intended request path

```text
afterimage command
  -> CLI command and config validation
  -> @afterimage/sdk
  -> authenticated /api/v1 request
  -> API authentication and trusted tenant resolution
  -> shared command/query use case
  -> repository and application services
```

The CLI may format responses and manage local configuration. Authorization decisions, deletion scope, connector operations, and evidence creation belong to the backend.

## Security and output requirements

- Use OAuth Authorization Code with PKCE when identity is implemented; never ask for passwords or AWS credentials.
- Keep short-lived credentials out of shell history and terminal output. Protect local token storage.
- Require explicit confirmation for destructive interactive commands and a deliberate non-interactive option for automation.
- Provide stable JSON output and meaningful exit codes for CI.
- Redact credentials and sensitive document content from errors and logs.
- Label simulated/local provider behavior clearly.

## Current limitation

The API currently provides status, project and connector metadata list/create, source list/register, artifact registration, source-lineage reads, and deletion request create/read. Verification, resurrection, and receipt CLI commands remain pending until their shared API operations are implemented.
