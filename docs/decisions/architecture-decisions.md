# Architecture decisions

This file records current project-level decisions. Revisit a decision when implementation evidence or a verified compatibility constraint changes it.

## Modular monolith with shared clients

**Decision:** Keep application use cases in the root Ansofra CQRS backend. The Next.js dashboard and `apps/cli` call the same versioned API, contracts, services, repositories, and deterministic engine.

**Reason:** The product needs consistent authorization and lifecycle behavior across both interfaces, while its current scale does not justify a distributed service fleet.

**Consequence:** The CLI must not access PostgreSQL, and frontend components must not implement lifecycle business rules.

## PostgreSQL and Drizzle with SQL migrations

**Decision:** PostgreSQL is the intended durable store, Drizzle provides typed schema declarations, and reviewed SQL migrations are authoritative.

**Current boundary:** Schema declarations and the initial migration exist, but the migration has not been applied and production repositories are not implemented. The memory repository is development/test infrastructure only.

## Deterministic engine and injected infrastructure

**Decision:** Keep traversal, verification classification, tombstone matching, and receipt canonicalization independent of HTTP, AWS, database drivers, and UI frameworks. Inject clocks, identifiers, hashing/signing, persistence, and provider probes.

**Reason:** The same rules need to be usable from API commands, workers, and tests without embedding provider behavior in the domain layer.

## Preserve the existing frontend

**Decision:** Keep the existing Next.js design system and visual identity. Make targeted responsive, content, accessibility, or API integration changes only for specific verified needs.

**Consequence:** Product previews must remain clearly labeled until backed by operational API data; no generic dashboard redesign is authorized by the architecture.

## Cloud deployment remains unprovisioned

**Decision:** AWS Amplify Gen 3 is the hosting direction in the supplied product objective. Additional AWS resources require current documentation review, account/resource inspection, and cost review before provisioning.

**Current boundary:** No Amplify backend, API, database, queue, or public deployment has been verified.
