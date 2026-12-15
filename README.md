# Afterimage

Afterimage is a proposed data lifecycle security product for organizations using AI knowledge systems. It is built around one question: after deleting a source, what happened to its chunks, embeddings, indexes, caches, summaries, memories and later re-ingestions?

> Deletion isn't done until it stays gone.

The first demo is intended to use a fictional enterprise RAG system and synthetic employee documents only. The current repository milestone is a marketing landing page and engineering scaffold; it does not yet perform production deletion, verification, resurrection monitoring, or receipt signing.

## Run the current landing page

Requirements: Node.js 22+ and pnpm 11.24.0.

```sh
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). No AWS credentials are needed for the local landing page.

## Website

The web app in `apps/web` includes the landing page, a page for each product and solution, Afterimage's user documentation at `/docs` (sources in `apps/web/src/content/docs`), branded error pages and an outbound redirect page. See the [landing page spec](docs/development/landing-page-spec.md) for the full site and link map.

## Product and system documentation

- [Product and system overview](docs/architecture/system-overview.md) — problem, lifecycle, architecture, technologies, security boundaries, reliability, and hackathon context.
- [Data flow and deletion lifecycle](docs/architecture/data-flow.md) — lineage, tombstones, async propagation, verification, evidence, and recovery states.
- [Frontend product brief](docs/development/frontend-product-brief.md) — user journey, screen responsibilities, state language, domain concepts, and accessibility expectations for building the UI.
- [Implementation status and submission checklist](docs/architecture/implementation-status.md) — implemented vs proposed work and supplied hackathon requirements.
- [Threat model](docs/security/threat-model.md) — assets, trust boundaries, threats, and required controls.
- [Local setup](docs/development/local-setup.md) — developer setup and GitHub-only checks policy.
- [Hosting decision](docs/architecture/decisions/0001-web-hosting.md) — current hosting boundary.

## Repository map

- `apps/web`: Next.js App Router UI.
- `src`: root Ansofra CQRS backend layers; currently scaffolding.
- `packages/engine`: provider-independent deterministic domain logic.
- `packages/contracts`: shared client/server schema package.
- `infrastructure/cdk`: reserved for justified custom AWS resources.
- `tests`: unit and browser tests.

## Technology direction

The checked-in web stack uses Next.js 16.5.1, React 19, TypeScript, Tailwind CSS, and Lucide icons. The intended backend is a modular monolith using CQRS, PostgreSQL, Drizzle ORM, Zod contracts, and a pure TypeScript domain engine. The target cloud architecture uses AWS Amplify Gen 3 with selected AWS services such as S3, SQS, Lambda, EventBridge, Bedrock, KMS, and CloudWatch where the implemented workflow needs them. These are target choices, not proof of working integrations. See the status document before relying on any capability.

## Quality checks

All tests, browser tests, lint, formatting, type checks, and production builds must run on GitHub Actions only, per project instruction. The workflow is `.github/workflows/ci.yml`; inspect its result for the exact commit/revision. A green CI run does not prove deployed AWS behavior or deletion guarantees.
