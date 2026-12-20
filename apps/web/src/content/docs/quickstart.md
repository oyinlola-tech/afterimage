# Quickstart

The current CLI creates project configuration, checks API availability, signs in with OAuth PKCE, creates/lists organizations, and can create/list projects and connectors, register/list sources, record/read lineage, request/list/read/queue deletion, inspect attempts and retry eligible scopes, run/read/list verification, check/list resurrection events, and issue/read receipts through the shared API. The dashboard uses that API for organization/project setup, catalog and connected lineage inspection, audit history, deletion/verification/resurrection lifecycle actions, and receipt detail/download. Both clients and configured services remain unverified end to end. Simulation and verification limits are described on the [availability](availability.md) page.

## 1. Start the local app and API

```sh
pnpm install
pnpm dev
```

The website runs at `http://localhost:3000`; the local API runs at `http://127.0.0.1:4000`.

## 2. Build the CLI

```sh
pnpm --filter @afterimage/cli build
node apps/cli/dist/cli.mjs --help
```

## 3. Configure and check the API

```sh
node apps/cli/dist/cli.mjs init --api-url http://127.0.0.1:4000 --project-name "Local demo"
node apps/cli/dist/cli.mjs status --json
node apps/cli/dist/cli.mjs doctor
```

Configure Cognito/PostgreSQL as described in `docs/development/local-setup.md` and provide a short-lived access token through a secure `AFTERIMAGE_TOKEN` environment mechanism. Create an organization, then select its ID before using tenant-scoped commands:

```sh
# Set AFTERIMAGE_TOKEN securely before using authenticated commands.
node apps/cli/dist/cli.mjs organizations create --name "Local demo workspace"
AFTERIMAGE_ORGANIZATION_ID=ORG_ID node apps/cli/dist/cli.mjs project list
```

The status response confirms only that the status route responded. It does not indicate database readiness or prove deletion functionality. See [availability](availability.md) for implementation boundaries.

## Next steps

- Review the current deletion request behavior and limits in [deletion requests](deletion.md).
- Read the [CLI reference](cli.md) for currently implemented commands.
