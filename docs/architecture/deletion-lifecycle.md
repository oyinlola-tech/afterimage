# Deletion lifecycle

This document describes the intended lifecycle and the narrower behavior implemented in the current code. No provider deletion is currently executed by the API.

## Intended lifecycle

1. An authorized actor submits a deletion request with an idempotency key.
2. The backend resolves the source in trusted organization scope and checks legal hold and existing tombstones.
3. It calculates the known downstream artifact scope from recorded lineage.
4. It persists the request, scope, tombstone, audit event, and dispatch intent transactionally.
5. Workers execute bounded, idempotent operations through connectors and record each attempt.
6. Verification probes query configured retrieval paths and classify observed absence, presence, or unreachable systems.
7. The request remains partial or failed when checks fail or coverage is unknown; retry and investigation remain available.
8. A receipt summarizes only persisted operations and checks, plus systems not checked and limitations.
9. Future matching ingestion is compared with tombstones and recorded as a resurrection event; blocking or quarantine depends on connector capability.

## Current code behavior

The deletion command checks permission, request idempotency, source existence, legal hold, and an existing tombstone. It traverses known artifact descendants, then inserts a requested deletion, tombstone, and audit event. The authenticated API composes these writes in one tenant-scoped PostgreSQL unit of work when configured; an in-memory adapter is used by unit fixtures. Migration application and database execution remain unverified. It does not call providers, verify retrieval, enqueue jobs, or prove physical erasure.

The engine and in-memory use cases include verification classification, tombstone matching, and canonical receipt construction. These are primitives, not a deployed lifecycle. The HTTP API exposes status, project and connector metadata create/list, source register/list, artifact record, source-lineage read, and deletion request create/read operations. Verification, resurrection, and receipt operations are not exposed.

## Outcome language

- **Requested** means the backend accepted and recorded a scoped request.
- **Attempted** means a provider operation was issued and its outcome recorded.
- **Verified absent** means a named configured probe observed absence at a stated time.
- **Partial or unverified** means one or more systems failed, could not be reached, or were not checked.
- **Physical erasure** is a separate provider/storage property and must not be inferred from an API acknowledgement or retrieval probe.

Receipts must preserve these distinctions and state their coverage limits.
