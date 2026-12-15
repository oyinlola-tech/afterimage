# Deletion requests

The current API can record and read a scoped deletion request. When configured, the request, calculated artifact scope, tombstone, and audit event are written in one tenant-scoped PostgreSQL transaction. This records intent; it does not remove a source or its artifacts, dispatch provider work, or verify retrieval. There is no dashboard action or background worker yet.

## Creating a request

The CLI can submit a request:

```sh
afterimage deletion request <source-id> --reason "Erasure request REF-2041" --idempotency-key <key>
```

Read a previously created request:

```sh
afterimage deletion get <deletion-id>
```

## What happens when you submit

1. Your identity and organization are taken from your session.
2. The source, scope, reason and idempotency key are validated.
3. Retention policies and legal holds are checked.
4. In a single transaction, Afterimage records the request, calculated scope, tombstone, and audit entry.
5. You receive a request ID and an initial state.

## Request states

| State              | Meaning                                                                          |
| ------------------ | -------------------------------------------------------------------------------- |
| Accepted           | Request and tombstone recorded; provider work may not have started               |
| Blocked by hold    | A retention policy or legal hold prevented dispatch for some or all of the scope |
| Running            | Workers are sending instructions to connected systems                            |
| Partially complete | Some systems succeeded; others failed, are unsupported or unknown                |
| Verifying          | Provider work finished and verification checks are running                       |
| Receipt available  | Evidence has been summarised; read its limitations                               |

## Idempotency

Submitting the same source and reason again with the same idempotency key returns the original request instead of creating a duplicate. Pass `--idempotency-key` explicitly; automatic key generation is not implemented.

## Retries and partial failure

Provider retries and partial-failure tracking are planned but not implemented. A request currently remains in its initial `requested` state. A provider acknowledgement, when provider support is added, must not be treated as proof of removal until [verification](verification.md) runs.
