# Deletion lifecycle

This document describes the intended lifecycle and the narrower behavior implemented in the current code. The API can record local simulation outcomes, but it does not execute deletion against a real provider.

## Intended lifecycle

1. An authorized actor submits a deletion request with an idempotency key.
2. The backend resolves the source in trusted organization scope and checks legal hold and existing tombstones.
3. It calculates the known downstream artifact scope from recorded lineage.
4. It persists the request, scope, tombstone, audit event, and dispatch intent transactionally.
5. Workers execute bounded, idempotent operations through connectors and record each attempt.
6. Verification probes query configured retrieval paths and classify observed absence, presence, or unreachable systems.
7. The request remains partial or failed when checks fail or coverage is unknown; retry and investigation remain available.
8. A receipt summarizes only persisted operations and checks, plus systems not checked and limitations.
9. Catalog source and artifact registration checks tombstones. Matching registration attempts are blocked and recorded; external provider writes are not automatically monitored or quarantined.

## Current code behavior

The deletion request command checks permission, request idempotency, source existence, legal hold, and an existing tombstone. It traverses known artifact descendants, then inserts a requested deletion, tombstone, and audit event. The authenticated API composes these writes in one tenant-scoped PostgreSQL unit of work when configured; an in-memory adapter is used by unit fixtures. The execution endpoint atomically creates pending attempts and durable job rows, then returns `202 Accepted` with job IDs. The deletion row is locked while the scope is validated and queued. An optional scope key list retries only the latest failed, retained, or unsupported result; successful, simulated-success, and pending scopes cannot be selected. Replays must use the same scope set and idempotency key. `processDeletionJob` claims a tenant-scoped job with an expiring lease, performs connector I/O outside the database transaction, and persists the outcome in a second transaction. An authenticated read endpoint exposes persisted per-scope attempts and safe job status/claim metadata to both clients. An SQS publisher dispatches durable job IDs after commit, and a Lambda handler validates messages and reports per-record failures. A CloudFormation template defines the queue, DLQ, permissions, and event-source mapping, but is not deployed. Transient connector exceptions release the durable job for SQS redelivery. No real provider connector, deployed worker, or retrieval probe exists yet. The local simulation remains non-production and never changes authoritative deletion status. Migration application and database execution are unverified.

Verification classification is deterministic. Authenticated verification run/read/list routes persist and expose each scoped probe and result with the deletion status and audit entry in tenant-scoped PostgreSQL transactions; project history is paginated newest first. The optional S3 probe checks exact object-key presence in allowlisted unversioned buckets; other probes report unreachable. These observations do not establish that a provider contains no copies or that downstream AI retrieval is clear. Exact-fingerprint tombstone matching is exposed through authenticated resurrection check/list routes and enforced by catalog registration guards, with tenant-scoped event and audit persistence. These are not a deployed lifecycle: real provider probes, scheduled verification, and automatic monitoring of external ingestion remain unavailable.

## Outcome language

- **Requested** means the backend accepted and recorded a scoped request.
- **Attempted** means a provider operation was issued and its outcome recorded.
- **Verified absent** means a named configured probe observed absence at a stated time.
- **Partial or unverified** means one or more systems failed, could not be reached, or were not checked.
- **Physical erasure** is a separate provider/storage property and must not be inferred from an API acknowledgement or retrieval probe.

Receipts must preserve these distinctions and state their coverage limits.
