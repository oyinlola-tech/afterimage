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

Open `http://localhost:3000`. The local API listens on `http://127.0.0.1:4000`. `GET /api/v1/status` works without external services. Other API routes use Cognito access-token verification, PostgreSQL membership, and tenant-scoped persistence when configured; the runtime requires `DATABASE_URL`, `COGNITO_USER_POOL_ID`, and `COGNITO_APP_CLIENT_ID`, plus matching user, organization, and membership rows. The API, shared SDK, and CLI expose catalog, lineage, deletion, verification run/history, resurrection, receipt, tombstone, and audit operations. The dashboard uses the same API-backed contracts. This source-level integration has not been verified against a configured Cognito/PostgreSQL runtime.

CLI API commands use the shared SDK. Configure `organizationId` with `afterimage init --organization-id <uuid>` or `AFTERIMAGE_ORGANIZATION_ID`. For browser login, set `AFTERIMAGE_COGNITO_DOMAIN` and `AFTERIMAGE_COGNITO_CLIENT_ID` (or reuse `COGNITO_APP_CLIENT_ID`), configure the Cognito public app client for authorization code + PKCE with `openid email`, and register `http://127.0.0.1/oauth/callback`. Run `afterimage auth login`; the CLI opens managed login and stores only the short-lived access token in a mode-0600 file under the current user’s private application configuration directory. Automation may instead inject a short-lived `AFTERIMAGE_TOKEN`. `afterimage auth logout` removes the local file; it does not revoke a token already issued by Cognito.

## Operational dashboard preview

The `/console` route uses Amplify Auth against the same Cognito user pool as the API, keeps the browser token session in `sessionStorage`, and calls `@afterimage/sdk` for organization, project, source, and audit data. It does not use the static marketing preview fixtures. Current source also includes project resource and lifecycle screens for connector/source metadata, registered lineage, deletion requests and attempts, paginated verification history, resurrection records, and receipt details/download. These screens have not been browser-tested or verified against a configured Cognito/PostgreSQL runtime. To configure the console, set `NEXT_PUBLIC_COGNITO_USER_POOL_ID`, `NEXT_PUBLIC_COGNITO_APP_CLIENT_ID`, and `NEXT_PUBLIC_AFTERIMAGE_API_URL`; the public Cognito values must match the server-side `COGNITO_USER_POOL_ID` and `COGNITO_APP_CLIENT_ID`. Configure the public app client for email sign-in and sign-up, verification codes, and SRP authentication. These `NEXT_PUBLIC_*` values are public identifiers, never secrets.

Set `API_ALLOWED_ORIGINS` on the API to a comma-separated exact origin list, such as `http://localhost:3000,http://127.0.0.1:3000` locally. In a deployed environment, replace these with the actual dashboard HTTPS origin. The API answers preflight only for the configured origins, API methods, and required SDK headers.

## Automated checks

Project instruction: run all tests, Playwright, lint, formatting, type checks, and production builds on GitHub Actions only. Do not run those automated checks on the developer PC. The workflow is `.github/workflows/ci.yml` and runs on pull requests and pushes to `main`. Push a revision and review the GitHub Actions result for that exact revision; a configured workflow is not evidence of a green run.

## Environment and AWS

The PostgreSQL migrations and Drizzle schema cover catalog, lineage, deletion jobs/attempts, verification, resurrection, and receipts, but migrations have not been applied or verified. No database or AWS credentials are required to view the marketing page. The API verifies Cognito access tokens and scopes its PostgreSQL transactions to the selected organization after checking membership. Deletion execution creates durable jobs; worker, SQS publisher/handler, and a CloudFormation queue/event-source template exist, but those AWS resources are not deployed. The optional S3 adapter requires worker/API `S3_DELETION_ALLOWED_BUCKETS` and matching IAM resources; see [deletion queue integration](deletion-queue.md) and [S3 connector limits](s3-deletion-connector.md). When configured, S3 can check exact object-key presence only in unversioned buckets; other provider and downstream retrieval probes report unreachable. Local simulation is non-production and does not produce provider evidence. Do not provision resources or add credentials until the deployment architecture and expected costs are reviewed. Never put AWS secrets in browser-visible variables.

## Frontend implementation guidance

Read [the frontend product brief](frontend-product-brief.md) and [system architecture](../architecture/system-architecture.md) before extending app screens. The marketing visualization remains static. `/console` contains API-backed screens in source but needs configured runtime infrastructure and browser validation. Use clearly labeled synthetic fixtures only for concept screens and avoid presenting fixtures or simulated provider results as live evidence.

### Receipt signing

For development, set RECEIPT_SIGNING_KEY_ID and RECEIPT_SIGNING_SECRET (at least 32 characters). For production, set RECEIPT_KMS_KEY_ARN to an RSA SIGN_VERIFY key ARN supporting RSASSA_PSS_SHA_256 instead. The runtime uses the AWS credential chain and needs kms:Sign and kms:Verify on that key. Set RECEIPT_KMS_VERIFY_KEY_ARNS to a comma separated list of previously trusted key ARNs to verify historical receipts after rotation. Grant kms:Verify on those keys and keep them enabled. Use keys in the configured KMS client region. Unknown key IDs are rejected. No key is provisioned by this configuration.
