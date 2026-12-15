# Quickstart

The current CLI creates project configuration, checks API availability, and can create/list projects, connectors and sources, record/read lineage, and request/read deletion through the shared API. OAuth login and dashboard workflows are not yet available.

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
node apps/cli/dist/cli.mjs init --api-url http://127.0.0.1:4000 --project-name "Local demo" --organization-id <uuid>
node apps/cli/dist/cli.mjs status --json
node apps/cli/dist/cli.mjs doctor
```

For project and source commands, configure Cognito/PostgreSQL as described in the repository's `docs/development/local-setup.md` and provide a short-lived access token through a secure `AFTERIMAGE_TOKEN` environment mechanism.

The status response confirms only that the status route responded. It does not indicate database readiness or prove deletion functionality. See [availability](availability.md) for implementation boundaries.

## Next steps

- Review the current deletion request behavior and limits in [deletion requests](deletion.md).
- Read the [CLI reference](cli.md) for currently implemented commands.
