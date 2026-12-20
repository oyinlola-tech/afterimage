# CLI architecture

The `afterimage` executable lives in `apps/cli`. It is a client of the shared `@afterimage/sdk` package and must use the same `/api/v1` contracts and server-side business rules as the dashboard. It must never access PostgreSQL directly.

## Current implementation

The package currently provides:

- `init` to write a Zod-validated project configuration with restrictive file permissions.
- `auth login` to sign in through Cognito managed login using Authorization Code with PKCE, and `auth logout` to remove local credentials. Authenticated API commands use the stored access token or an explicit `AFTERIMAGE_TOKEN` automation override.
- `status` to call the unauthenticated API status route.
- `doctor` to check the Node.js version, configuration, and status route.
- `organizations list` and `organizations create` to list memberships or bootstrap a workspace for the authenticated identity without an existing organization selector.
- `demo seed` to create a synthetic `Demo Enterprise` workspace, `Enterprise Knowledge Assistant` project, employee-001 source, and a ten-artifact lineage graph through the shared API. Connector references use the non-production simulation adapter and are labelled as synthetic; the command seeds metadata and does not run provider deletion or retrieval verification.
- `audit list` to read paginated organization audit history when the caller has audit-read permission.
- `tombstones list --project-id <id>` to inspect a project's persistent deletion markers without retrieving their fingerprint digests.
- `sources list` and `sources register` to read or add authenticated source metadata through `@afterimage/sdk`. Registration sends a SHA-256 digest and non-secret reference only; it never sends document contents. Project selection follows the explicit option or configured default.
- `project list` and `project create` to manage project records through the same SDK and organization context.
- `connectors list` and `connectors create` to manage non-secret endpoint references and declared connector capabilities through the same SDK. Declarations do not test provider connectivity or perform discovery.
- `lineage show <source-id>` and `lineage record <source-id>` to read or extend the registered artifact graph through the same API. Artifact locators are references only; contents are never uploaded through these commands.
- `deletion scope <source-id>` previews registered descendants and request blockers through the shared API. `deletion request <source-id>`, `deletion list --project-id <id>`, and `deletion get <deletion-id>` create and inspect scoped requests. The server recalculates scope when recording a request. `deletion execute` queues durable jobs; `deletion attempts <deletion-id>` reads persisted connector outcomes and worker job states through the shared API.
- `sources legal-hold <source-id> --held <true|false>` sets or releases a source legal hold through the shared API; only owners and administrators are authorized.
- `deletion execute/attempts`, `verification run/list/get`, `resurrection check/list/resolve`, and `receipt issue/get` use the shared API and report simulation and verification limits explicitly. Owners and admins can record a resurrection classification with `afterimage resurrection resolve <event-id> --resolution <classification>`. The command requires confirmation or `--yes`; classifications do not perform external remediation.
- Human-readable and JSON status and source-list output.

CLI login requires `AFTERIMAGE_COGNITO_DOMAIN` and the public Cognito app client ID (`AFTERIMAGE_COGNITO_CLIENT_ID`, falling back to `COGNITO_APP_CLIENT_ID`). Cognito must allow only the authorization-code grant for this client, `openid email` scopes, and a loopback callback URL such as `http://127.0.0.1/oauth/callback`. The CLI binds a temporary port on `127.0.0.1`, checks OAuth state, uses S256 PKCE, and sends no client secret. It stores only the access token and expiry in a private per-user configuration directory (`$XDG_CONFIG_HOME/afterimage` or `~/.config/afterimage` on Linux, `~/Library/Application Support/afterimage` on macOS, and `%LOCALAPPDATA%\afterimage` on Windows). POSIX directory/file permissions are restricted to the current user; Windows relies on the per-user Local AppData ACL. It does not persist refresh tokens. These commands have not been verified by GitHub Actions. Local logout deletes the stored token but does not revoke an already issued JWT, which remains usable until it expires.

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

- Use OAuth Authorization Code with PKCE; never ask for passwords or AWS credentials.
- Keep access tokens out of shell history and normal terminal output. Store only short-lived access tokens with restrictive local permissions; do not persist refresh tokens.
- Require explicit confirmation for destructive interactive commands and a deliberate non-interactive option for automation.
- Provide stable JSON output and meaningful exit codes for CI.
- Redact credentials and sensitive document content from errors and logs.
- Label simulated/local provider behavior clearly.

## Current limitation

The API and CLI also expose deletion execution with local simulation, persisted verification history whose non-S3 runtime probes currently return unreachable, exact-fingerprint resurrection checks, and signed receipt issue/read. These are recorded workflows, not live provider deletion or universal erasure proof. The CLI OAuth PKCE flow is implemented in source but not CI-verified or exercised against a configured Cognito pool. Secure OS keychain integration, access-token revocation, provider adapters beyond S3, and connected runtime verification remain unfinished.

Use `afterimage connectors search <connector-id> --embedding-file <path>` to query a controlled vector index. The file contains a JSON numeric array. Results contain locators and cosine scores; use `--json` for automation. Search requires verification permission.
