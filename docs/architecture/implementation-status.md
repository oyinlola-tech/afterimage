# Implementation status and build sequence

Status reflects the repository at the time of this document. A scaffold or proposed design is not an implemented or production-verified feature.

| Capability                                     | State                                                 | Evidence / next step                                                                                                                       |
| ---------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Product positioning and synthetic RAG scenario | Defined                                               | Product brief and landing page; keep demo data synthetic                                                                                   |
| Marketing landing page                         | Implemented as a static/local UI                      | `apps/web/src/app/page.tsx` and components; it is not an operational dashboard                                                             |
| Repository structure and CQRS conventions      | Scaffolded                                            | `src/` domains mostly contain empty barrel files; add real commands/queries incrementally                                                  |
| Pure lineage engine                            | Minimal implementation                                | `packages/engine/src/index.ts` traverses descendant relationships and avoids cycles; expand with deterministic deletion/verification logic |
| Tenant context, lineage commands and deletion request use cases | Implemented as injected CQRS use cases over the in-memory repository only | `src/middlewares/resolveTenantContext.middleware.ts` derives roles from authenticated memberships; lineage scope, request idempotency, legal-hold rejection, tombstones and audit records are covered by unit tests. No HTTP route or durable database adapter is wired yet. |
| Shared contracts                               | Minimal                                               | Contracts package currently exports Zod; define versioned schemas and client-safe errors                                                   |
| Authentication and tenant isolation            | Not implemented                                       | Add trusted server-derived identity, authorization and tenant-scoped repository access                                                     |
| PostgreSQL/Drizzle schema and migrations       | Not implemented                                       | Model required entities, constraints, transactions, audit and idempotency; use reviewed SQL migrations                                     |
| Connector inventory and artifact lineage       | Not implemented                                       | Start with one controlled synthetic demo connector and explicit provider capabilities                                                      |
| Deletion request and durable tombstone         | Not implemented                                       | Implement authorized command, policy/hold decision, transaction and durable dispatch intent                                                |
| Queue/worker propagation                       | Not implemented                                       | Add idempotent bounded jobs, per-provider outcomes and failure recovery                                                                    |
| Verification and resurrection checks           | Not implemented                                       | Build deterministic result classification and a scheduled or repeatable re-ingestion check                                                 |
| Evidence and signed receipt                    | Not implemented                                       | Define scope/limitations, evidence records, canonical payload and signing boundary                                                         |
| AWS resources and Amplify deployment           | Not implemented                                       | `amplify.jsonc` is a stub; no cloud resources are provisioned                                                                              |
| CI checks                                      | Configured, execution status must be read from GitHub | `.github/workflows/ci.yml`; user requires tests/build/quality checks to run on GitHub only                                                 |

## Recommended order for a working demonstration

1. **Pin the product slice.** Keep one organization, one project, a small set of synthetic employee records, and a controlled RAG-like lineage. Document what the demo does not model.
2. **Build the frontend yourself.** Use the frontend brief and state vocabulary in `docs/development/frontend-product-brief.md`. Keep mock/synthetic data plainly labeled until API contracts exist.
3. **Define contracts and domain model.** Agree on IDs, tenant scope, artifact types, request/result statuses, provider capability reporting and error codes before wiring UI to backend.
4. **Implement trusted auth and persistence.** Add organization/project authorization, tenant-scoped repositories, schema/migrations and audit/idempotency constraints.
5. **Make one end-to-end deletion path real.** Create lineage, request, tombstone, queue/worker adapter, one controlled target, and explicit partial/unknown states.
6. **Add verification and resurrection.** Test retrieval behavior deterministically and model later re-ingestion against the persistent tombstone.
7. **Add evidence and receipt.** Report only observed actions/checks and their coverage. Add KMS signing only after payload semantics are stable.
8. **Deploy and prove the submission.** Install/use the required Amplify Agent Toolkit skill, deploy within the applicable free-tier constraints, verify a public URL, prepare a short demo and a truthful 500+ word article including cost. Capture links/evidence for each contest requirement.
9. **Use GitHub Actions for checks.** Push a revision and inspect its workflow run. Do not run tests, lint, typecheck, format checks, Playwright, or production build on the developer PC per project instruction.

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
