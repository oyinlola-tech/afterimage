# Afterimage

Afterimage is a proposed data lifecycle security product for organizations using AI knowledge systems. It is built around one question: after deleting a source, what happened to its chunks, embeddings, indexes, caches, summaries, memories and later re-ingestions?

> Deletion isn't done until it stays gone.

The first demo is intended to use a fictional enterprise RAG system and synthetic employee documents only. The repository has an early CQRS foundation with in-memory lineage, deletion, verification and resurrection use cases, plus receipt signing primitives. These are not yet a production API or durable deletion system.

## Run the current landing page

Requirements: Node.js 24+ and pnpm 11.24.0.

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). `pnpm dev` starts the Next.js app and the local API on `http://127.0.0.1:4000`. `GET /api/v1/status` works without credentials. Authenticated source listing and registration can be enabled with PostgreSQL and Cognito configuration; see [local setup](docs/development/local-setup.md). No deletion or verification workflow is available through the API yet.

The CLI also supports authenticated project listing/creation and source listing through the shared SDK. OAuth login is not implemented yet; see [CLI architecture](docs/architecture/cli-architecture.md) for current token setup and limitations.

## Website

The web app in `apps/web` includes the landing page, a page for each product and solution, Afterimage's user documentation at `/docs` (sources in `apps/web/src/content/docs`), branded error pages and an outbound redirect page. See the [landing page spec](docs/development/landing-page-spec.md) for the full site and link map.

## Product and system documentation

- [System architecture](docs/architecture/system-architecture.md) — product, lifecycle, architecture, technologies, security boundaries, and reliability.
- [Data flow and deletion lifecycle](docs/architecture/data-flow.md) — lineage, tombstones, async propagation, verification, evidence, and recovery states.
- [Frontend product brief](docs/development/frontend-product-brief.md) — user journey, screen responsibilities, state language, domain concepts, and accessibility expectations for building the UI.
- [Implementation status and submission checklist](docs/development/implementation-status.md) — implemented vs proposed work and supplied hackathon requirements.
- [Threat model](docs/security/threat-model.md) — assets, trust boundaries, threats, and required controls.
- [Local setup](docs/development/local-setup.md) — developer setup and GitHub-only checks policy.
- [Hosting decision](docs/architecture/decisions/0001-web-hosting.md) — current hosting boundary.

## Repository map

- `apps/web`: Next.js App Router UI.
- `src`: root Ansofra CQRS backend; partial use cases still use in-memory persistence.
- `packages/engine`: provider-independent deterministic domain logic.
- `packages/contracts`: shared client/server schema package.
- `packages/sdk`: shared versioned HTTP transport used by the CLI and intended for the dashboard.
- `migrations`: versioned PostgreSQL SQL history; initial migration is not yet applied. Project, source, membership, connector, and audit adapters are present; other entities remain memory-backed.
- `infrastructure/cdk`: reserved for justified custom AWS resources.
- `tests`: unit and browser tests.

## Technology direction

The checked-in web stack uses Next.js 16.5.1, React 19, TypeScript, Tailwind CSS, and Lucide icons. The backend foundation uses CQRS, PostgreSQL, Drizzle ORM, Zod contracts, Cognito JWT verification, and a pure TypeScript domain engine. Connector inventory metadata is available through the API, SDK, and CLI; provider connections are not. AWS Amplify Gen 3, lifecycle API workflows, background workers, and operational dashboard workflows are not wired yet. See the status document before relying on any capability.

## Quality checks

All tests, browser tests, lint, formatting, type checks, and production builds must run on GitHub Actions only, per project instruction. The workflow is `.github/workflows/ci.yml`; inspect its result for the exact commit/revision. A green CI run does not prove deployed AWS behavior or deletion guarantees.
