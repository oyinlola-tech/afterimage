# Deletion requests

The API records and reads scoped deletion requests. When configured, the request, calculated artifact scope, tombstone, and audit event are written in one tenant-scoped PostgreSQL transaction. Requests can be listed by project. Execution atomically records pending per-scope attempts and jobs, then publishes those jobs after commit when SQS is configured. A lease-aware worker, SQS publisher, Lambda handler, and queue/DLQ template exist in source, but no AWS resources have been deployed.

The worker includes a non-production simulation and an optional allowlisted S3 object deletion adapter. S3 deletion is limited to unversioned general purpose buckets; provider acknowledgement does not prove physical erasure. See [S3 connector limits](connectors.md). The dashboard can request and queue deletion, inspect persisted attempts and worker job states, run configured checks, and issue a receipt. Attempt history is fetched from the shared API and may be refreshed after workers update their records.

## Creating and inspecting requests

```sh
afterimage deletion request <source-id> --reason "Erasure request REF-2041" --idempotency-key <key>
afterimage deletion list --project-id <project-id>
afterimage deletion get <deletion-id>
afterimage deletion execute <deletion-id> --idempotency-key <execution-key>
afterimage deletion attempts <deletion-id>
```

Execution queues work; it does not synchronously run provider operations. Replaying the same execution key and scope set returns the same durable jobs for republishing. To retry, pass scope keys from `afterimage deletion attempts` or the dashboard. Only scopes whose latest outcome is failed, retained, or unsupported are eligible. The retry creates a new attempt for those scopes only; the API locks the deletion row while it validates and queues them.

## Request states and limits

The API records `requested`, `verifying`, `verified`, `partially_verified`, `failed`, or `held` states. Only configured provider responses and verification observations update lifecycle status. A local simulation is labeled and does not change authoritative deletion status. Unsupported connectors, failed operations, legal holds, unknown coverage, and pending work remain distinguishable in stored records and receipts.

The tombstone remains available for exact-fingerprint resurrection checks. The catalog API blocks and records attempts to register a source with a matching digest or add artifacts to a tombstoned source. This does not block writes made directly to external providers or detect paraphrases. A receipt summarizes only recorded evidence and states its limits; it is not proof that every copy has been erased.
