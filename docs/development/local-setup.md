# Development setup

## Prerequisites

- Node.js 24 or later.
- pnpm 11.24.0 (matches `package.json`).
- GitHub access for automated quality checks.

## Run the current landing page

From the repository root:

```sh
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The local API listens on `http://127.0.0.1:4000`. `GET /api/v1/status` works without external services. Project, connector metadata, source, artifact-lineage, and deletion-request routes compose Cognito access-token verification with PostgreSQL membership and persistence when configured; they require `DATABASE_URL`, `COGNITO_USER_POOL_ID`, and `COGNITO_APP_CLIENT_ID`, plus matching user, organization, and membership rows. List routes support bounded pagination; source lineage returns registered artifact references and parent relationships. Deletion requests persist scope and tombstones but do not execute providers or run verification.

The CLI supports `afterimage sources list` through the same SDK route. Configure `organizationId` with `afterimage init --organization-id <uuid>` or `AFTERIMAGE_ORGANIZATION_ID`, and provide a short-lived Cognito access token through `AFTERIMAGE_TOKEN`. OAuth login and protected token storage are not implemented yet.

## Automated checks

Project instruction: run all tests, Playwright, lint, formatting, type checks, and production builds on GitHub Actions only. Do not run those automated checks on the developer PC. The workflow is `.github/workflows/ci.yml` and runs on pull requests and pushes to `main`. Push a revision and review the GitHub Actions result for that exact revision; a configured workflow is not evidence of a green run.

## Environment and AWS

The PostgreSQL migration and Drizzle schema are an early database foundation; project, membership, connector, source, and audit adapters exist, and no migration has been applied or verified. No database or AWS credentials are required to view the current page. Before using the feature routes, review the migration and apply it to a disposable database with `psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f migrations/0001_initial.sql`. Cognito access tokens are verified server-side; the API sets `app.organization_id` from the authenticated member context for each transaction. Do not provision resources or add credentials until the deployment architecture and expected costs are reviewed. Never put AWS secrets in browser-visible variables.

## Frontend implementation guidance

Read [the frontend product brief](frontend-product-brief.md) and [system architecture](../architecture/system-architecture.md) before building app screens. Shared schemas and transport are emerging, but the production API is not available yet. Use clearly labeled synthetic fixtures for UI development and avoid presenting fixtures or the current marketing visualization as live provider results.
