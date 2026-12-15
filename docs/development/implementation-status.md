# Implementation status and build sequence

Last reviewed: 2026-12-15. A scaffold or proposed design is not an implemented or production-verified feature. The existing frontend is user-authored and must be preserved while API-backed behavior is added.

| Capability                                     | State                                                 | Evidence / next step                                                                                                                       |
| ---------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Product positioning and synthetic RAG scenario | Defined                                               | Product brief and landing page; keep demo data synthetic                                                                                   |
| Marketing landing page                         | Implemented as a static/local UI                      | `apps/web/src/app/page.tsx` and components; it is not an operational dashboard                                                             |
| Repository structure and CQRS conventions      | Partial implementation                               | `src/` contains tenant context, lineage, deletion, verification, resurrection and receipt use cases; many other domain folders remain empty |
| Pure lineage and evidence engine                | Partial implementation                               | `packages/engine/src/` has multi-parent traversal, cycle checks, verification classification, tombstone matching and canonical receipt construction; no comprehensive engine coverage yet |
| Tenant context, source registration, lineage commands and deletion request use cases | Partial catalog PostgreSQL paths; deletion remains in memory | Source registration accepts a SHA-256 digest, checks project/connector scope and records audit; artifact and lineage reads use tenant-scoped artifact/edge persistence; deletion remains memory-backed |
| Shared contracts and SDK                        | Partial implementation                               | Zod request/view contracts and `@afterimage/sdk` provide status, project/connector create/list, source list/register, artifact registration, and source-lineage reads; feature routes are composed in local and Lambda handlers when configured |
| Authentication and tenant isolation             | Cognito catalog routes wired; identity provisioning pending | Project/source/connector operations verify Cognito access tokens and then resolve membership using the trusted `sub`; configure `COGNITO_USER_POOL_ID`, `COGNITO_APP_CLIENT_ID`, and `DATABASE_URL`, and provision matching user/member records. Other API authorization and deployed gateway configuration remain pending |
| PostgreSQL/Drizzle schema and migrations         | Schema plus catalog/lineage adapters             | Project, membership, connector, source, artifact, lineage-edge, and audit persistence use tenant-scoped transactions; other repositories are not implemented, and the migration has not been applied or verified |
| Connector inventory and artifact lineage        | Metadata and lineage APIs; lifecycle partial         | Tenant-scoped connector create/list and artifact record/source lineage read are available in the API, SDK, and CLI. They store metadata and references only; provider connections and deletion execution remain incomplete |
| Deletion request and tombstone                  | In-memory workflow only                              | Request scope, idempotency, legal hold, tombstone and audit use case exist; no durable transaction/outbox or provider dispatch |
| Queue/worker propagation                        | Not implemented                                      | Add idempotent bounded jobs, per-provider outcomes and failure recovery |
| Verification and resurrection checks            | In-memory use cases only                             | Probe interfaces, result classification, verification runs and fingerprint matching exist; no scheduler, provider adapter, quarantine or durable events |
| Evidence and signed receipt                     | Partial, provider-injected                           | Canonical receipt command, SHA-256 digest and local HMAC adapter exist; production key management, durable evidence objects and complete probe evidence remain |
| AWS resources and Amplify deployment           | Not implemented                                       | `amplify.jsonc` is a stub; no cloud resources are provisioned                                                                              |
| CLI                                               | Initial command slice                                 | `apps/cli` implements `init`, `status`, `doctor`, `project list/create`, authenticated `connectors list/create`, `sources list`, and `lineage show/record` using the shared SDK; provider connections are absent. Token is environment supplied, OAuth PKCE and token storage are absent, and build/runtime is unverified |
| CI checks                                      | Configured, execution status must be read from GitHub | `.github/workflows/ci.yml` uses Node 26 and includes backend typechecking; run status must be read from GitHub; no local automated checks are permitted |

## Recommended order for a working demonstration

1. **Complete persistence and API.** Implement tenant-safe PostgreSQL repositories and connect the existing commands/queries to authenticated `/api/v1` routes.
2. **Build shared lifecycle execution.** Add connector capability contracts, a truthful local adapter, deletion attempts/outbox, retry-safe jobs, verification probes and resurrection dispositions.
3. **Build both clients on the same contracts.** Expand the CLI beyond status and wire the existing frontend to real API operations without redesigning its visual system.
4. **Complete shared end-to-end behavior.** Verify that records and actions initiated in either client are visible to the other, including verification, receipts and resurrection.
5. **Add production integrations and security.** Implement supported provider adapters, OAuth PKCE, Amplify/CDK deployment, KMS signing, evidence storage and monitoring after current docs/cost review.
6. **Use GitHub Actions for checks.** Run tests, lint, typecheck, formatting, browser checks and builds on GitHub only; inspect the run for the exact revision.
7. **Prepare the submission.** Verify Amplify skill usage, free-tier deployment, public URL, repository, demo video, article, category tag, and contest rules with evidence.

## Current-turn evidence

- Added multi-parent lineage contracts, domain traversal, and bounded traversal failure behavior.
- Added an initial SQL migration and Drizzle table declarations, tenant RLS policies, tenant transaction helper, and PostgreSQL connection factory. The migration has not been applied; project and source repositories are the only durable entity adapters so far.
- Added `/api/v1/status`, authenticated project and connector create/list plus source register/list routes, API Gateway HTTP API payload-v2 adapter, and shared SDK methods. Feature routes are composed in local and Lambda entrypoints with Cognito access-token verification and tenant-scoped PostgreSQL ports. They remain unavailable until required environment, schema, and identity/member rows are configured.
- Added receipt issue/integrity use cases, canonical checked/unverified system summary, SHA-256, and local HMAC signing primitive. Production signing, durable evidence objects, and full operation-level evidence remain incomplete.
- Added corresponding unit test cases. They have not been run locally, per the repository rule. No GitHub Actions result for these changes has been verified.
- Added an in-memory source registration command with project/connector scope validation, SHA-256 digest-only input, duplicate reference rejection, permission enforcement and audit recording. The request and source view contracts include the required connector. Tests were added but have not been run; durable field mapping is still pending.
- Added a tenant-authenticated, dependency-injected source-registration controller/route and shared SDK method with a safe response schema. Unit cases cover registration, unauthenticated calls, non-member tenant selection, and insufficient permission; checks have not been run.
- Updated `UnitOfWork.transaction` to require the trusted organization ID and threaded it through deletion, lineage, source, verification, resurrection and receipt use cases. The memory adapter accepts the context but does not enforce RLS; the PostgreSQL source-registration adapter sets it transaction-locally.
- Added Cognito access-token verification with `aws-jwt-verify` and lazy source-route composition in local and Lambda entrypoints. Source listing is tenant authenticated, permission checked, paginated in PostgreSQL, and exposed through the shared SDK with fingerprint digests omitted. The PostgreSQL source-registration unit of work and membership repository set transaction-local tenant context, map source `externalRef`/`fingerprintDigest` to `external_id`/`content_hash`, and atomically persist the source and audit event. Configuration, user/member provisioning, DB connection, and migration remain unverified; other entity repositories remain pending.
- Added `GET /api/v1/sources` with project filtering, bounded pagination, source-read permission checks, and a safe view contract shared by the SDK. A test case covers the SDK-to-route path, pagination metadata, digest omission, and tenant transaction context; it has not been run.
- Added CLI `sources list` with human/JSON output, organization selector config/environment override, and short-lived access-token environment input. OAuth PKCE and secure token storage remain unimplemented. The config test now covers the organization override; no checks were run.
- Added authenticated project create/list commands with role checks, tenant-scoped pagination, transactional audit events, PostgreSQL project persistence, shared SDK and OpenAPI contracts, and CLI `project list/create` commands. An SDK/API unit case covers project creation, listing, and audit creation; it has not been run.
- Added tenant-scoped connector reference create/list across PostgreSQL repository composition, API controllers/routes, shared contracts, SDK, CLI, OpenAPI and CLI docs. Registration authorizes `connector:manage`, checks project ownership, persists the audit event, and never accepts credentials. Shared API fixture now backs project, source and connector API/SDK tests; checks have not been run.
- Added a PostgreSQL artifact repository that writes artifacts and parent edges in the same tenant-scoped transaction, plus authenticated artifact registration and source-lineage read endpoints. Added shared SDK calls, CLI `lineage show/record`, OpenAPI schemas, and an SDK-to-route lineage case. Source fingerprints remain excluded from the response. Migration/DB execution and GitHub Actions checks remain unverified.
- Audited source module barrels across backend, web, CLI, contracts, engine and SDK. Moved web error-page content to `apps/web/src/errors`, centralized duplicated lifecycle error messages and SDK fallback errors, and reused the shared HTTP method/status constants. No local checks were run; current GitHub Actions status has not been inspected.
- Added targeted mobile CSS for the fixed-width dashboard preview, product-page device stage, hero spacing, and docs pager. The desktop styles were left intact. No browser validation was run in this phase.
- The existing frontend source and visual design remain the source of truth; the operational dashboard is not connected to the API.
- AWS identity is currently unavailable because the configured session previously expired. No AWS resources were created and no deployment was attempted.

## Hackathon submission checklist from the supplied brief

- [ ] Proof the Amplify skill was installed in AWS Agent Toolkit and used to build the app.
- [ ] App deployed on AWS Amplify using the free tier.
- [ ] Working public URL available during judging.
- [ ] Public GitHub repository with app code and README.
- [ ] Demo video under three minutes.
- [ ] Article of at least 500 words: overview, problem/impact, aha moment, useful tip/resource, lessons and what would change, operating cost.
- [ ] One Builder Center category tag. Workplace efficiency is the closest stated fit for the current product concept; confirm the final tag against current rules.
- [ ] Original work and eligibility/rules verified by entrant.

Do not mark an item complete based only on documentation or a local preview. The deadline and judging schedule in the provided brief should be checked against the live contest rules before planning submission; this document records the supplied brief, not an independently verified current schedule.
