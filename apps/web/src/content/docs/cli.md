# CLI reference

The CLI supports project configuration, OAuth PKCE sign-in, API availability, organization creation/listing, project creation/listing, connector reference creation/listing, source listing, lineage inspection/recording, deletion request listing/inspection/creation/execution/attempt history, verification run/read, exact-fingerprint resurrection checks/event listing, and receipt issue/read. It uses the shared `@afterimage/sdk` HTTP client. Deletion execution queues jobs for a worker; provider and verification capabilities depend on the configured runtime.

## Install and run from this workspace

```sh
pnpm --filter @afterimage/cli build
node apps/cli/dist/cli.mjs --help
```

## Available commands

| Command | Description |
| --- | --- |
| `afterimage --help` | Show implemented CLI commands. |
| `afterimage --version` | Show the package version. |
| `afterimage init` | Create a private, validated `afterimage.config.json`. |
| `afterimage status` | Request the unauthenticated `/api/v1/status` endpoint. |
| `afterimage doctor` | Check Node.js 24+, configuration, and API availability. |
| `afterimage organizations list` | List organizations linked to the authenticated identity. |
| `afterimage organizations create --name <name>` | Create an organization and grant the caller owner membership. |
| `afterimage audit list` | List recent audit events in the selected organization (requires audit-read permission). |
| `afterimage tombstones list --project-id <id>` | List persistent project tombstones without exposing fingerprint digests. |
| `afterimage project list` | List projects in the selected organization. |
| `afterimage project create --name <name>` | Create a project (requires project-management permission). |
| `afterimage connectors list` | List connector references for the configured or selected project. |
| `afterimage connectors create --name <name> --kind <kind> --endpoint-ref <reference> [--capability <capability...>]` | Register non-secret connector metadata and operator-declared operations for a project. Declarations do not establish provider connectivity. |
| `afterimage connectors inspect <connector-id>` | Inspect connector metadata and declared operations in the configured or selected project. |
| `afterimage sources list` | List source metadata, optionally filtered with `--project-id`. |
| `afterimage sources get <source-id>` / `afterimage sources inspect <source-id>` | Retrieve source metadata and its registered lineage through the shared source-lineage API. |
| `afterimage sources register --connector-id <id> --name <name> --external-ref <reference> --fingerprint-digest <sha256>` | Register source metadata only. The command sends a digest and reference, never document contents. |
| `afterimage lineage show <source-id>` | Show a source and its registered derived artifacts. |
| `afterimage lineage trace <source-id> [--json]` | Trace registered descendants in breadth-first depth order. |
| `afterimage lineage export <source-id> [--json]` | Export registered source/artifact lineage as CSV or a JSON API response. |
| `afterimage lineage record <source-id> --project-id <id> --connector-id <id> --kind <kind> --locator <reference>` | Record an artifact and its parent relationships. |
| `afterimage deletion request <source-id> --reason <reason> --idempotency-key <key>` | Record a scoped deletion request and tombstone. |
| `afterimage deletion request` / `execute` | Both prompt before mutation; non-interactive automation must pass `--yes`. |
| `afterimage deletion get <deletion-id>` | Inspect the request state, scope, and recorded checks. |
| `afterimage deletion list --project-id <id>` | List project deletion requests with pagination. |
| `afterimage deletion execute <deletion-id> --idempotency-key <key> [--scope-key <scope-key...>]` | Queue all scopes, or retry only latest failed, retained, or unsupported scopes; the worker records outcomes asynchronously. |
| `afterimage deletion attempts <deletion-id>` | Read persisted per-scope outcomes and worker job states. |
| `afterimage verification run <deletion-id>` | Record per-scope observations; S3 checks exact object-key presence, while other probes are reported as unreachable. |
| `afterimage verify <deletion-id>` | Shortcut for `verification run`. |
| `afterimage sources legal-hold <source-id> --held <true|false>` | Set or release a source legal hold; requires an organization owner or administrator. |
| `afterimage verification list --project-id <id>` | List persisted verification runs and their check evidence with pagination. |
| `afterimage verification get <run-id>` | Inspect a persisted verification run. |
| `afterimage resurrection check --project-id <id> --fingerprint-digest <digest...>` | Compare observed SHA-256 digests with tombstones and record exact matches. |
| `afterimage resurrection list --project-id <id>` | List recorded resurrection events. |
| `afterimage receipt issue <deletion-id>` | Create a signed snapshot of the request's recorded scope and checks. |
| `afterimage receipt get <receipt-id>` | Read a receipt and check its digest and signature. |
| `afterimage receipt verify <receipt-id>` | Verify the stored receipt digest and signature. |
| `afterimage receipt download <receipt-id> --output <path>` | Save the receipt integrity response as a new private JSON file; existing files are never overwritten. |

Organization creation and listing do not require an organization selector. For CI, initialize without prompts and provide a short-lived token through the CI secret store. Create or list organizations, then set an organization selector before tenant-scoped commands:

```sh
afterimage init --api-url https://api.example.com --project-name "Example AI App"
afterimage organizations create --name "Example workspace" --json
AFTERIMAGE_ORGANIZATION_ID=ORG_ID afterimage project list --json
```

For feature commands, sign in with `afterimage auth login` or provide a short-lived Cognito access token as `AFTERIMAGE_TOKEN` through a secure environment mechanism. Use `AFTERIMAGE_ORGANIZATION_ID` to override the configured organization, `AFTERIMAGE_API_URL` to override the API URL, and `AFTERIMAGE_CONFIG` to select another config path. The CLI stores the access token in a user-only local file; see [security](security.md) for its limits.

Use scope keys reported by `deletion attempts` to request a targeted retry. Only latest failed, retained, or unsupported attempts are eligible; successful, pending, and simulated-success scopes are excluded. A retry uses a new idempotency key, and replaying that key with a different scope set is rejected. Deletion execution returns pending per-scope attempts and durable job IDs. A worker and SQS Lambda handler exist in source, but SQS resources and event mapping are not deployed. The local simulation is disabled in production and never affects external data. Verification persists per-scope outcomes; S3 probes can check object-key presence when configured, while downstream retrieval remains unverified. Resurrection checks compare exact fingerprints only. Connector and artifact registration store metadata and non-secret references; they do not discover document contents. Feature commands require Cognito and PostgreSQL configuration, plus provisioned user and organization membership rows.

Receipt operations also require `RECEIPT_SIGNING_KEY_ID` and `RECEIPT_SIGNING_SECRET`. The configured signer is local HMAC rather than KMS. Receipts snapshot recorded checks and deletion attempts, including simulation labels; they do not prove provider deletion or physical erasure.
