# Data flow and deletion lifecycle

This document describes intended product behavior and identifies what is currently wired. The API exposes status, catalog operations, source lineage, deletion request create/list/read/execute, verification run/read, exact-fingerprint resurrection check/list, and receipt issue/read. Tenant-scoped PostgreSQL adapters cover project, connector, source, artifact, lineage-edge, deletion request, tombstone, deletion attempt/job, verification run/probe/result, resurrection event, receipt, membership, and audit data. The migration and database behavior have not been verified. Execution requests persist pending attempts/jobs and publish to SQS after commit when configured; a worker, handler, and infrastructure template exist in source, but no queue resources or event mapping are deployed. The worker includes a local simulation and optional S3 deletion/object-presence adapters limited to allowlisted, unversioned general purpose buckets; neither is deployed or runtime-verified. The local simulation never changes authoritative deletion status. S3 presence checks query exact key metadata only, not downstream retrieval; other provider probes remain unreachable. See [implementation status](../development/implementation-status.md).

## 1. Inventory and lineage

A connector discovers a source in an organization/project. The server records a provider-scoped identity and version without using document text as an identifier. Parsers and downstream systems report derived artifacts and parent/child relationships. Repository queries return only records authorized for the caller's trusted tenant context. A lineage view should disclose discovery time and confidence because provider inventories may be incomplete.

```mermaid
flowchart TD
  S[Source document] --> P[Parsed text]
  P --> C[Chunks]
  C --> E[Embeddings]
  E --> I[Vector or search index]
  P --> SU[Generated summary]
  I --> CA[Cached answer]
  CA --> M[Conversation memory]
  S -. backup/restore path .-> B[Backup copy]
  B -. can re-ingest .-> I
```

The graph is illustrative; actual artifact types and provider relationships must come from connector observations, not assumptions.

## 2. Request and tombstone

1. Authenticate and establish tenant/project context on the server.
2. Validate source identity, requested scope, reason/reference, and idempotency key.
3. Check authorization, retention policy, and legal hold.
4. In a transaction, create the deletion request, durable tombstone, audit entry, and dispatch/outbox record (or equivalent reliable enqueue intent).
5. Return a request ID and accepted/blocked status. “Accepted” means recorded, not completed.

The current API records the request, scope, tombstone, and audit entry in one tenant-scoped PostgreSQL transaction when configured. A separate authenticated endpoint records pending per-scope attempts and durable job rows for a stable idempotency key, returning `202 Accepted`. After commit, the SQS publisher sends `{ organizationId, jobId }` messages; failures return service unavailable, and retrying the same idempotency key republishes durable job IDs. The CloudFormation template defines the queue, DLQ, least-privilege policies, and worker mapping but has not been deployed. `processDeletionJob` releases transient connector failures for SQS retry and stores successful or terminal outcomes. The local simulation remains non-production. An optional S3 connector can delete an object key from an explicitly allowlisted, unversioned general purpose bucket; it refuses enabled or suspended versioning because a key-only delete would create a delete marker rather than remove existing versions. S3 responses record a provider-reported action and are not physical-erasure proof. The in-memory use case follows the same repository contract.

A tombstone is retained after jobs finish. It provides a durable comparison point for future syncs, restores, and re-ingestion events. It should contain only the minimum identity and policy data needed to prevent resurrection.

## 3. Asynchronous propagation

A dispatcher sends work to a queue. A thin worker loads the tenant-scoped request, claims an idempotent attempt, calls provider adapters for the approved scope, stores structured outcomes, and emits audit/domain events. Each provider may have different semantics: delete, invalidate, compact, expire, or mark inaccessible. The UI must distinguish not attempted, running, succeeded per provider, failed, unsupported, and held states.

Queue delivery can be duplicated and a worker can run again after a timeout. Therefore provider calls and state transitions must be idempotent, retries bounded, and poison jobs routed for review. Partial failure must be resumable without resetting already recorded outcomes. Do not infer provider completion from queue acknowledgement alone.

## 4. Verification and resurrection

Verification runs named checks against configured retrieval paths. Checks may include exact identity queries and semantic probes. Bedrock may propose embeddings or candidate probes, but deterministic application logic classifies returned observations; an LLM must not decide that deletion succeeded. A result should say what was queried, when, against which version/provider, and whether it found a match, found no match, errored, or could not run.

“No match” means no match in that check at that time. It does not prove physical erasure, cover unconfigured systems, or establish backup expiration. Scheduled checks and connector syncs compare observed artifacts against active tombstones. A match creates a resurrection event with source, path, timestamp, and disposition; it does not silently clear the tombstone.

## 5. Evidence and receipt

Evidence records preserve provider attempts and verification observations. A receipt summarizes one request and references those records. It must state scope, systems checked, paths and methods, times, exceptions, holds, and limitations. Keep the signed payload versioned and canonical if KMS signing is implemented. A valid signature attests to the signed payload's integrity under a key; it does not make unsupported claims true.

## Outcome vocabulary

| Outcome                    | Meaning                                                                    | Does not imply                                   |
| -------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------ |
| Source removed             | Source provider reports the source removed/inaccessible                    | Derived copies or backups are gone               |
| Derivatives handled        | Named discovered derivatives were acted upon                               | Undiscovered copies do not exist                 |
| Retrieval check clear      | A named retrieval test found no match at a given time                      | Physical erase or all possible prompts are clear |
| Tombstone active           | Future ingestion can be compared to a deletion record                      | Every connector honors it already                |
| Physical erasure confirmed | A storage/provider-specific process supplies evidence for physical erasure | Other systems or retained backups are erased     |
| Retained/held              | Policy or legal hold preserves data or delays deletion                     | Deletion is complete                             |

## Failure and recovery states

- **Validation/authorization failure:** no job is accepted; return a safe error without leaking cross-tenant existence.
- **Hold or retention block:** persist an auditable blocked decision; do not dispatch deletion beyond allowed scope.
- **Provider timeout:** record unknown outcome and retry idempotently; reconcile before claiming success.
- **Partial provider failure:** preserve successful attempts, retry supported failures, show excluded systems.
- **Queue/worker failure:** retain dispatch intent, bounded retry, dead-letter/manual review, alert on age/depth.
- **Verification inconclusive:** state inconclusive; do not promote to complete.
- **Resurrection:** keep tombstone, create event, quarantine/block/re-delete only under explicit policy, then verify again.
