# CLI reference

The CLI supports project configuration, API availability, project creation/listing, connector reference creation/listing, source listing, lineage inspection/recording, and deletion request inspection/creation. It uses the shared `@afterimage/sdk` HTTP client. OAuth login, provider connections, deletion execution, verification, resurrection, and receipt commands are not implemented yet.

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
| `afterimage project list` | List projects in the selected organization. |
| `afterimage project create --name <name>` | Create a project (requires project-management permission). |
| `afterimage connectors list` | List connector references for the configured or selected project. |
| `afterimage connectors create --name <name> --kind <kind> --endpoint-ref <reference>` | Register non-secret connector metadata for a project. |
| `afterimage sources list` | List source metadata, optionally filtered with `--project-id`. |
| `afterimage lineage show <source-id>` | Show a source and its registered derived artifacts. |
| `afterimage lineage record <source-id> --project-id <id> --connector-id <id> --kind <kind> --locator <reference>` | Record an artifact and its parent relationships. |
| `afterimage deletion request <source-id> --reason <reason> --idempotency-key <key>` | Record a scoped deletion request and tombstone. |
| `afterimage deletion get <deletion-id>` | Inspect the request state, scope, and recorded checks. |

For CI, initialize without prompts:

```sh
afterimage init --api-url https://api.example.com --project-name "Example AI App" --organization-id <uuid>
afterimage status --json
```

For feature commands, provide a short-lived Cognito access token as `AFTERIMAGE_TOKEN` through a secure environment mechanism. Use `AFTERIMAGE_ORGANIZATION_ID` to override the configured organization, `AFTERIMAGE_API_URL` to override the API URL, and `AFTERIMAGE_CONFIG` to select another config path. The CLI does not yet implement OAuth login or token storage.

The API also implements authenticated project create/list, connector reference create/list, source register/list, artifact lineage record/read, and deletion request create/read operations. A deletion request transaction records the request, calculated artifact scope, tombstone, and audit event. It does not dispatch provider work or verify deletion. Connector and artifact registration store metadata and non-secret references; they do not connect to providers or inspect document contents. Feature commands require Cognito and PostgreSQL configuration, plus provisioned user and organization membership rows.
