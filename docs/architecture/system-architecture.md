# Afterimage: product and system overview

## Product in one sentence

Afterimage is a data lifecycle security product concept for organizations using AI knowledge systems. It is designed to track where information has propagated, coordinate deletion across those copies, and check whether deleted information later returns.

**Product promise:** “Deletion isn't done until it stays gone.” This is a design goal, not a claim that the current repository already performs production deletion.

## Why the product exists

An AI application may transform one source document into parsed text, chunks, embeddings, vector or search index entries, cached answers, summaries, conversation memory, and backup copies. Removing the original file does not, by itself, remove all derivatives. A later sync or restore can also recreate data that appeared to be deleted. Teams need an auditable answer to three questions: what copies were in scope, which systems acknowledged a change, and what checks were run afterwards?

Afterimage treats deletion as a lifecycle with separate outcomes:

1. **Source removed** — the original system no longer serves the source.
2. **Derived copies handled** — known chunks, embeddings, indexes, caches, and summaries were addressed where supported.
3. **Retrieval checked** — configured retrieval paths were queried for residual information.
4. **Resurrection monitored** — later ingestion or restore events are checked against a durable tombstone.
5. **Evidence recorded** — a scoped record reports actions, observations, timestamps, systems, and unresolved limits.
6. **Physical erasure assessed separately** — backups, retention windows, legal holds, provider behavior, and storage media lifecycle can prevent or delay physical erasure.

A successful API response or one empty search result is not proof of universal erasure. Any receipt must state what it covers and what it does not.

## Intended users and first demonstration

The intended users are security, privacy, and platform engineering teams responsible for AI applications that ingest organizational knowledge. The first demonstration is a fictional enterprise RAG knowledge base containing **synthetic employee documents only**. It should make the invisible copies visible and show a deletion request moving through propagation, verification, and later resurrection checks.

## How a user should understand the workflow

1. Connect or select a source system and a project/workspace.
2. Inspect a source and its known lineage: source → parsed representation → chunks → embeddings/indexes → caches or generated derivatives.
3. Start a deletion request with an explicit scope and reason/reference that does not require putting document contents into the audit trail.
4. Review retention or legal-hold constraints and confirm which integrations are in scope.
5. Track the request while asynchronous workers attempt supported actions. Partial failure remains visible and retryable.
6. Run retrieval checks against named paths and record the probe, time, result classification, and limitations.
7. Keep the tombstone so re-ingestion can be blocked or surfaced later.
8. Review a receipt that reports verified observations rather than an unqualified “deleted everywhere” statement.

## System boundaries and technology

The intended system is a **modular monolith**, not a fleet of microservices. Business rules stay in root `src/` and the deterministic engine. The Next.js web app is a client of backend application use cases. Background AWS entrypoints, when added, should be thin adapters into the same jobs/commands.

| Area                 | Selected or proposed technology                                                                                          | Current repository status                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Web application      | Next.js App Router, React, TypeScript, Tailwind CSS, Lucide icons                                                        | Landing page and an early API-backed `/console` exist; the console supports organization/project management, connector/source metadata, registered lineage, deletion lifecycle actions, and persisted worker attempt/job status reads. It remains unverified against configured services and does not provide provider connection management |
| Backend organization | Ansofra-style layers and CQRS: commands mutate, queries read, repositories persist                                       | Cognito-authenticated routes persist catalog, lineage, deletion requests/attempts, verification runs, exact-fingerprint resurrection events, and signed receipts through tenant-scoped PostgreSQL adapters when configured; deletion execution is limited to non-production simulation or the optional allowlisted S3 adapter, and verification can check S3 object presence when configured |
| Domain engine        | Pure TypeScript algorithms, independent of HTTP/AWS/database                                                             | Multi-parent traversal, bounded scope, verification classification, tombstone matching, canonical receipt generation |
| Shared contracts     | Zod schemas/types shared by UI and backend                                                                               | Feature inputs/views, shared errors, status, project, connector, source, lineage, deletion, verification history, and resurrection SDK methods exist; feature routes are composed in local/Lambda entrypoints when Cognito and PostgreSQL are configured |
| Database             | PostgreSQL with Drizzle ORM and explicit SQL migrations                                                                  | Initial schema, migration, connection factory and tenant transaction helper exist; project, connector, source, artifact, lineage-edge, deletion, verification, tombstone, resurrection, membership and audit adapters are implemented, but migration is unapplied and DB behavior is unverified |
| Cloud app foundation | AWS Amplify Gen 3 Next.js adapter for the web app; the existing Cognito/PostgreSQL API remains a separate service boundary | `amplify.jsonc` and root pnpm hoisting are configured for the `apps/web` monorepo app; no AWS app or public deployment is provisioned. The config does not add an Amplify managed database or auth backend |
| Object storage       | S3 for source objects and synthetic/versioned fixtures                                                                   | Optional worker-side deletion connector for explicitly allowlisted unversioned general purpose buckets; not deployed or runtime-verified |
| Async work           | SQS queues and Lambda workers; EventBridge scheduled verification                                                        | Tenant-scoped jobs, post-commit SQS publisher, worker, handler, and CloudFormation queue/event-source template exist in source; resources are not deployed and scheduled verification is absent |
| AI-specific support  | Bedrock may generate embeddings or candidate semantic probes                                                             | Proposed; deterministic code must classify outcomes; no Bedrock integration      |
| Receipt signing      | KMS-backed signatures for integrity where justified                                                                      | Receipt command and injectable signer/digest exist; only a local HMAC signer is implemented, no KMS adapter or evidence object store |
| Observability        | CloudWatch logs/metrics/alarms with redaction                                                                            | Proposed; no production telemetry                                                |
| Quality              | Vitest, Playwright, ESLint, Prettier, TypeScript                                                                         | Configured; GitHub Actions is the required runner for automated checks           |

### Frontend ownership

The existing Next.js application and visual design are user-authored and must be preserved. Before editing a component, inspect its styles, parent layout, design tokens, assets, routes, and responsive behavior. Make targeted functional or content corrections only when needed; do not replace the design system. The system contract it should reflect is tenant/workspace context, source and lineage inspection, explicit deletion scope, asynchronous job status, verification limits, tombstones, and evidence/receipts. Do not present illustrative integrations, sample counts, or mock receipts as live system evidence. The current landing-page artwork is a product visualization, not a connected console.

A useful initial screen set is:

- **Workspace overview:** active projects and recent deletion requests, with only backed-by-data counts.
- **Sources:** searchable inventory, connection/sync health, source version and status.
- **Lineage detail:** interactive graph or accessible tree/list alternative; artifact type, owning provider, last observed time, and discovery confidence.
- **Deletion request:** scope summary, affected systems, holds/retention, confirmation and idempotency behavior.
- **Request detail:** per-system attempt timeline, queued/running/retry/failed states, safe retry action, and verification progress.
- **Verification:** retrieval paths checked, probe type, result, time window, classification, and known coverage gaps.
- **Resurrection events:** re-ingestion/restore observation, matched tombstone, disposition, and audit trail.
- **Receipt detail:** signed/unsigned status, scope, evidence references, checked systems, timestamps, exceptions, and explicit limitations.

Use loading, empty, permission-denied, partial-failure, retrying, stale-data, and success states. Keep source document contents out of screens and logs unless a narrowly scoped, authorized feature requires them. Prefer accessible tables/lists alongside visual lineage so the workflow remains usable with keyboard and assistive technology.

## Architecture map

```mermaid
flowchart LR
  U[Security or platform user] --> W[Next.js web app]
  W --> R[Thin route/controller boundary]
  R --> V[Validation and trusted auth context]
  V --> C[Commands and queries]
  C --> E[Pure domain engine]
  C --> RP[Repositories]
  RP --> DB[(PostgreSQL - proposed)]
  C --> EV[Domain events and audit]
  C --> Q[SQS - proposed]
  Q --> J[Thin Lambda worker - proposed]
  J --> P[Provider interfaces]
  P --> S3[S3 source storage]
  P --> VS[Vector/search/cache systems]
  J --> VR[Verification and resurrection checks]
  VR --> ER[Evidence and receipt]
  ER --> KMS[KMS signing - proposed]
  SCH[EventBridge schedule - proposed] --> Q
  AI[Bedrock - optional proposed] -. candidate probes/embeddings .-> P
```

Dashed or marked proposed services are target architecture, not deployed dependencies.

## Backend rules

- **Commands** own mutation use cases; **queries** own reads. Keep the business flow in these files, without a separate handler layer.
- Controllers/routes stay thin: authenticate, establish trusted tenant context, validate, call a command/query, map the response.
- Repositories are the only persistence boundary. Critical tombstone/audit/job-outbox mutations should be transactional where possible.
- Every unit-of-work transaction carries the trusted organization ID; PostgreSQL adapters must establish transaction-local RLS context before repository operations.
- External providers are interfaces/adapters. Do not couple domain code to AWS SDKs, a specific vector store, or a provider's deletion semantics.
- Use explicit dependency injection and centralized configuration, enums, errors, permissions, and constants.
- Preserve small focused source files (target ≤250 handwritten lines) and the existing directory/barrel conventions.

## Tenant and security boundary

Every tenant-owned read and mutation must derive organization identity from authenticated server-side context, never trust a browser-supplied organization ID as authority. Authorize project/source access before exposing lineage or starting work. Validate payload size and shape; rate-limit sensitive operations; use idempotency keys; redact secrets and content from logs; preserve audit events; restrict workers to the providers and records they need. Enforce isolation in application authorization and repository queries, with database constraints/policies where supported.

Source registration takes a SHA-256 fingerprint digest and never accepts the source document itself. A digest is an identifier for matching, not proof that the document was erased or that semantically similar content will match.

## Reliability and evidence

A deletion request should create a durable tombstone before asynchronous provider work begins. Jobs need stable IDs, idempotent effects, bounded retries, visibility/lease handling, and a dead-letter/manual-review path. Provider timeouts and partial success must remain explicit. A worker retry must not erase evidence of the earlier attempt. Scheduled checks can compare newly observed source/artifact identities against tombstones and create resurrection events.

The receipt is a report over evidence, not the evidence itself. The intended complete receipt includes a stable request ID, tenant/project scope, source identity reference, policy/hold decision, each system attempted, provider response classification, verification methods and timestamps, failures/exclusions, and retention limits. The current code signs a canonical, versioned snapshot with local HMAC and includes the key identifier; signing proves payload integrity under that key, not that omitted systems were checked or physical erasure occurred. Production KMS signing remains pending.

## Delivery and hackathon context

The supplied contest brief requires proof that the Amplify skill was installed and used, deployment on AWS Amplify free tier, a publicly reachable live app during judging, a GitHub repository and README, a demo video under three minutes, a 500+ word build article including operating cost and lessons, one Builder Center category tag, and original work. The judging criteria are evenly weighted across technical innovation, craft/reliability, usefulness/impact, and creativity/storytelling. These are submission requirements from the brief, not completed achievements.

Afterimage's strongest category fit appears to be **#workplace-efficiency** because it helps workplace platform/security teams manage the lifecycle of data in AI knowledge systems. This is a product-positioning recommendation; choose the final Builder Center tag based on the actual submitted product and current rules. A compelling demo should follow one synthetic source through lineage discovery, deletion, retrieval checks, tombstone protection, and a scoped receipt. The article should be honest about the initial aha moment, the service choices, what remains limited, and measured/estimated costs.

## Repository map

- `apps/web/` — Next.js landing page and future product UI.
- `src/` — backend application layers and domain service scaffolding.
- `packages/engine/` — deterministic, provider-independent algorithms.
- `packages/contracts/` — shared contracts and Zod export.
- `infrastructure/cdk/` — reserved for custom AWS resources not managed by Amplify.
- `migrations/` — reserved for reviewed PostgreSQL migrations.
- `tests/` — unit and browser tests; GitHub Actions is the only authorized automated test/build runner.
- `docs/` — product, architecture, security, development, and frontend implementation handoff.

## Current implementation truth

The repository currently contains a responsive marketing site, shared Zod contracts, `/api/v1/status`, and Cognito-authenticated catalog, lineage, deletion, verification, resurrection, receipt, tombstone, execution-history, and audit APIs. The shared SDK and CLI cover catalog, lineage, deletion requests, attempts and scoped retries, verification run history, resurrection checks, and receipts. PostgreSQL schema/migration and tenant-scoped adapters persist these records but database behavior has not been exercised. Execution requests persist pending deletion jobs and publish messages after commit when SQS is configured. A lease-aware worker, SQS Lambda handler, and CloudFormation queue/event-source template are present, but resources and worker are not deployed. The non-production simulation never touches external systems. Optional S3 adapters can delete and check exact object-key presence in allowlisted unversioned buckets; they do not verify downstream retrieval and are undeployed/unverified. The receipt runtime uses local HMAC only in non-production rather than KMS. `/console` has an unverified Amplify Auth + shared-SDK slice for organization/project setup, catalog registration, connected-record lineage inspection, audit, deletion, verification, resurrection, and receipt detail/download. The lineage explorer is not a spatial graph; provider connection management, complete source/connector pagination, settings, invitations, providers beyond S3 object operations, deployed queues, KMS signing, and AWS deployment remain incomplete. No cloud resources are provisioned. See [implementation status](../development/implementation-status.md) for the work split.
