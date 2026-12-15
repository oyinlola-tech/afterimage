# Afterimage engineering handbook

Read this file before starting a major feature, changing architecture, dependencies, shared contracts, database structure, AWS resources, or frontend design. On resume, also read `docs/architecture/system-architecture.md` and `docs/development/implementation-status.md`, then inspect the current worktree and verify claims against code.

## Product and truthfulness

Afterimage tracks the path of data entering AI systems, coordinates scoped deletion, verifies configured retrieval paths, detects matching re-ingestion, and records evidence. The tagline “Deletion isn't done until it stays gone” is a product goal, not a guarantee. Distinguish source deletion, artifact deletion, retrieval inaccessibility, physical erasure, retention, pending work, failure, and unknown coverage. Never claim a connector acknowledgement proves deletion or that fingerprint matching detects paraphrases. Label synthetic and simulated behavior clearly; use synthetic data only.

## Architecture and ownership

- Keep root `src/` as the Ansofra CQRS backend. Do not create `src/modules` or `apps/api`.
- `apps/web` owns the existing Next.js frontend; `apps/cli` owns the `afterimage` executable; `packages/contracts`, `packages/engine`, and `packages/sdk` are shared workspace packages.
- Dashboard and CLI use the same versioned API, identity, authorization, contracts, services, engine, repositories, and data. The CLI must never connect directly to PostgreSQL. The browser must never receive server credentials or business rules.
- Keep the engine deterministic and independent of HTTP, AWS, Next.js, CLI frameworks, browser APIs, and database drivers. Infrastructure calls enter through injected interfaces.
- Prefer the existing modular monolith. Add a service or dependency only for a concrete requirement; do not add Kafka, Kubernetes, Redis, Neo4j, or a second frontend framework without measured need.
- Preserve tenant context from authenticated identity through commands, queries, transactions, jobs, events, and repositories. A client-supplied organization ID is a selector, never proof of authorization.
- Every unit-of-work transaction receives the trusted organization ID; PostgreSQL adapters must set the transaction-local RLS context before repository calls.

## Ansofra CQRS and naming

- Commands mutate; queries read. Put each use case directly in its `.command.ts` or `.query.ts` file. Do not add handler layers.
- Controllers handle HTTP only. Repositories own persistence. Interfaces define external/provider boundaries. Validate untrusted inputs at boundaries with shared Zod contracts.
- Use camelCase TypeScript filenames and action-oriented function names: `requestDeletion.command.ts`, `getDeletion.query.ts`, `source.controller.ts`, `source.repository.ts`, `s3.connector.ts`, `processDeletion.worker.ts`.
- `index.ts` files only re-export public API. Keep business logic, initialization, queries, and side effects out of barrels. Use direct imports within a module if a barrel would create a cycle.
- Every source-code module directory with implementation files must have an `index.ts` that re-exports its public files; update the parent barrel when the public API changes. Keep shared errors, constants, enums, permissions, and public contracts in their designated directories and import the existing definitions instead of redeclaring them. Do not add empty barrels to configuration-only, generated, asset, or test-discovery directories.
- Centralize public contracts, API paths, permissions, statuses, limits, configuration, errors, and error messages. Avoid repeated business literals and duplicated types.
- Use explicit dependency injection for clocks, IDs, repositories, authentication, signers, connectors, and event buses. Do not hide production dependencies in globals.

## TypeScript and source quality

- Use strict TypeScript, ESM, meaningful names, narrow types, and runtime validation. Avoid `any`, non-null assertions, needless casts, dead code, and unexplained abbreviations.
- Prefer focused 50–150 line source files and functions under 40 lines. Split cohesive responsibilities when a file approaches 200 lines; handwritten source files must stay below 250 lines. Larger SQL migrations or naturally large schemas may exceed this when readable.
- Use Prettier and ESLint conventions already configured. Do not compress logic to meet a line cap. Comments should explain security-sensitive or non-obvious decisions, not restate code.
- Keep package boundaries explicit and package scripts honest. Update lockfiles when manifests or workspace dependencies change.

## Database and persistence

- Use PostgreSQL and Drizzle; reviewed, ordered SQL migrations are the authoritative history. Do not use Prisma, `db push`, or untracked schema synchronization.
- Keep Drizzle declarations aligned with migrations. Use UUIDs, foreign keys, tenant-aware uniqueness, indexes, transactions, and idempotency constraints where required.
- Keep persistence behind repositories. Use tenant-scoped queries and application authorization even where PostgreSQL RLS is enabled. RLS is not a substitute for checking roles or resource ownership, especially for privileged roles.
- Tombstones, evidence, and audit history must not be casually mutable or deleted. Preserve deletion history and record each provider attempt independently.
- Never store connector credentials in plaintext database fields. Store references to an appropriate secret manager and never log secret values or source contents.

## API and security

- Both products call `/api/v1`. Share request/response schemas, pagination, error envelopes, request IDs, and SDK behavior.
- Authenticate before resolving tenant context; authorize each resource and action server-side. Validate requests and relevant responses. Use idempotency keys for mutations and bounded rate limits for sensitive operations.
- Use parameterized database operations. Validate connector URLs and restrict destinations to reduce SSRF. Apply timeouts, bounded retries, safe error mapping, and structured redacted logs.
- Never log passwords, access/refresh tokens, credentials, secrets, or full sensitive document contents. Use least-privilege IAM and short-lived identity tokens. Do not create a second password store.
- Source registration accepts a SHA-256 fingerprint digest only; never send source document contents through that API.
- Receipts report only evidence actually recorded, including checked and unverified systems, outcomes, and limits. A digest/signature proves payload integrity/origin under a key, not universal erasure.

## Frontend preservation

- The existing frontend design is authoritative. Before editing UI, inspect the component, its parent, styles, tokens, fonts, assets, routes, and responsive behavior.
- Preserve layout, typography, colors, spacing, radii, animation, navigation, and responsive identity. Make the smallest targeted correction for a verified defect. Do not replace the design system or introduce a generic template.
- Add real API-backed states: loading, empty, error, permission denied, partial failure, and success. Never put hardcoded production statistics or fake integrations on operational screens. Explicitly label synthetic demo data.
- Keep accessible keyboard interaction and reduced-motion behavior without changing visual identity unnecessarily.

## CLI and dashboard

- CLI package lives in `apps/cli`, executable name is `afterimage`, and it uses the shared SDK. Support human and JSON output, useful exit codes, config validation, non-interactive CI, and safe confirmation for destructive operations.
- CLI login uses OAuth Authorization Code with PKCE and short-lived tokens; never ask for passwords or long-lived AWS credentials. Protect local token storage and keep tokens out of shell history/output.
- Connect the existing dashboard to the same API; do not build separate business logic. Only show counts and lifecycle outcomes backed by API data.

## AWS and deployment

- Use the installed AWS Amplify Agent Toolkit skill and current official AWS documentation before changing Amplify or AWS integration. Inspect existing resources/config before initialization or deployment.
- Use Amplify Gen 3 for the agreed application foundation and CDK only for justified extra resources. Keep Lambda/API handlers thin and call the same application services.
- Do not provision cloud resources or services that can create meaningful charges without cost review and required approval. Configure environment separation, budgets/alerts where available, encryption, least privilege, and resource tags.
- Never invent AWS credentials, deployment success, a public URL, provider integration, or cost figures. Keep preview and production claims distinct.

## Testing and completion

- Add unit, integration, browser, CLI, and security coverage with the feature. Include cross-tenant, unauthorized mutation, idempotency, partial failure, resurrection, and receipt-integrity cases as applicable.
- All tests, builds, type checks, lint, formatting, and browser automation must run in GitHub Actions only. Do not execute these checks on the developer machine. Do not claim a check passed until its actual GitHub run is inspected for the exact revision.
- Before reporting completion, inspect the diff and worktree, check all changed-file sizes, review docs against implementation, and verify the required GitHub workflow and any external state. A configured workflow is not a green run; a local preview is not a deployment.
- Update `docs/development/implementation-status.md` after each major phase with completed, in-progress, pending, failed-check, known-limit, decision, and external-blocker evidence. Keep all claims bounded by what was verified.
