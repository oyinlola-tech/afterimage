# Afterimage

Afterimage is a proposed data lifecycle security product for organizations using AI knowledge systems. It is built around one question: after deleting a source, what happened to its chunks, embeddings, indexes, caches, summaries, memories and later re-ingestions?

> Deletion isn't done until it stays gone.

The first demo is intended to use a fictional enterprise RAG system and synthetic employee documents only. The repository has an early CQRS foundation and authenticated APIs for catalog, lineage, deletion requests, durable pending jobs, verification runs, exact-fingerprint resurrection checks, and signed receipts. A lease-aware worker, SQS publisher, SQS Lambda handler, and CloudFormation queue/event-source template exist in source. Optional S3 object deletion and object-presence adapters are allowlist-gated and limited to unversioned general purpose buckets; neither has been deployed or runtime-verified. S3 presence checks do not verify AI retrieval. PostgreSQL migrations and database behavior are unverified, and no AWS resources are deployed.

## Run the website and dashboard slice

Requirements: Node.js 24+ and pnpm 11.24.0.

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) for the marketing site or [http://localhost:3000/console](http://localhost:3000/console) for the early operational dashboard. The console needs public Cognito and API URL environment values, matching server-side Cognito configuration, PostgreSQL, user membership rows, and an API origin allowlist; see [local setup](docs/development/local-setup.md). It can manage organizations and projects, register connector and source metadata, record and inspect lineage, review audit activity, request and queue deletion, retry eligible scopes, refresh persisted worker attempt/job states, browse paginated verification history, and issue receipts through the shared SDK. These workflows have not been browser/runtime-verified. Connector registration is metadata only; it does not connect to a provider or configure credentials. Source registration sends a SHA-256 digest and reference, never document bytes. `GET /api/v1/status` works without credentials. The deletion execution endpoint returns `202 Accepted` with durable pending job IDs, and `GET /api/v1/deletion-executions?deletionId=…` reads their persisted status. The non-production simulation is available only to worker code, never calls an external system, and does not change authoritative deletion status. Optional S3 verification checks exact object-key presence in unversioned buckets; it does not query downstream AI retrieval paths. Other verification probes remain unreachable. Receipt routes require a local HMAC key and are disabled in production until KMS signing is implemented.

The CLI supports authenticated project and connector metadata, sources, lineage, deletion request/list/read/attempts, queued execution and scoped retries, verification run/read/list, resurrection checks, and receipt issue/read through the shared SDK. `afterimage demo seed` creates a clearly labelled synthetic organization, project, employee-001 source, and RAG lineage graph through the same API; it does not execute provider operations. Sign in with `afterimage auth login` using Cognito Authorization Code + PKCE, or supply `AFTERIMAGE_TOKEN` in automation. Cognito requires a public app client configured with a loopback callback; see [CLI architecture](docs/architecture/cli-architecture.md) for setup and token-storage limits.

## Website

The web app in `apps/web` includes the landing page, a page for each product and solution, Afterimage's user documentation at `/docs` (sources in `apps/web/src/content/docs`), branded error pages, an outbound redirect page, and an early authenticated `/console` workflow. See the [landing page spec](docs/development/landing-page-spec.md) for the public site link map.

## Product and system documentation

- [System architecture](docs/architecture/system-architecture.md) — product, lifecycle, architecture, technologies, security boundaries, and reliability.
- [Data flow and deletion lifecycle](docs/architecture/data-flow.md) — lineage, tombstones, async propagation, verification, evidence, and recovery states.
- [Receipt lifecycle](docs/architecture/receipts.md) — API behavior, signing configuration, and current evidence limits.
- [Frontend product brief](docs/development/frontend-product-brief.md) — user journey, screen responsibilities, state language, domain concepts, and accessibility expectations for extending the UI.
- [Implementation status and submission checklist](docs/development/implementation-status.md) — implemented vs proposed work and supplied hackathon requirements.
- [Threat model](docs/security/threat-model.md) — assets, trust boundaries, threats, and required controls.
- [Local setup](docs/development/local-setup.md) — developer setup and GitHub-only checks policy.
- [Deletion queue integration](docs/development/deletion-queue.md) — SQS infrastructure template, runtime configuration, and retry boundaries.
- [Hosting decision](docs/architecture/decisions/0001-web-hosting.md) — current hosting boundary.

## Repository map

- `apps/web`: Next.js App Router UI.
- `src`: root Ansofra CQRS backend; partial use cases still use in-memory persistence.
- `packages/engine`: provider-independent deterministic domain logic.
- `packages/contracts`: shared client/server schema package.
- `packages/sdk`: shared versioned HTTP transport used by the CLI and dashboard.
- `migrations`: versioned PostgreSQL SQL history; initial migration is not yet applied. Project, source, membership, connector, lineage, deletion, verification, tombstone, resurrection, receipt, and audit adapters are present.
- `infrastructure/cdk`: reserved for justified custom AWS resources.
- `tests`: unit and browser tests.

## Technology direction

The checked-in web stack uses Next.js 16.5.1, React 19, TypeScript, Tailwind CSS, Amplify Auth for Cognito, and Lucide icons. The backend foundation uses CQRS, PostgreSQL, Drizzle ORM, Zod contracts, Cognito JWT verification, and a pure TypeScript domain engine. The `/console` dashboard uses the shared SDK for organization and project management, connector/source metadata registration, searchable registered lineage inspection, deletion and verification lifecycle actions, persisted verification history, resurrection events, receipts, and audit data; it remains unverified in a connected runtime. The lineage explorer includes a layered graph of registered parent references, an accessible artifact list, and recursively linked upstream/downstream details. Connector inventory, attempt persistence, and verification run persistence are available through the API, SDK, and CLI; deletion jobs can be published to SQS when configured and a lease-aware worker and Lambda handler are present. The worker has a local simulation adapter plus optional S3 deletion and object-presence adapters, disabled until explicitly allowlisted; S3 supports only unversioned general purpose buckets and is not deployed or runtime-verified. S3 object-presence checks do not verify retrieval from vector, search, cache, or AI systems. Amplify Gen 3 Next.js deployment configuration is present, but no AWS app, public deployment, or deployed queue has been verified. See the status document before relying on any capability.

## Quality checks

All tests, browser tests, lint, formatting, type checks, and production builds must run on GitHub Actions only, per project instruction. The workflow is `.github/workflows/ci.yml`; inspect its result for the exact commit/revision. A green CI run does not prove deployed AWS behavior or deletion guarantees.
