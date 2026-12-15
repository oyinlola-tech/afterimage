# Deletion requests

A deletion request records your intent to remove a source and everything derived from it.

## Creating a request

From the dashboard, open a source and choose **Request deletion**. From the CLI:

```sh
afterimage delete --source employee-001 --reason "Erasure request REF-2041"
```

Preview the scope without creating a request:

```sh
afterimage delete --source employee-001 --dry-run
```

## What happens when you submit

1. Your identity and organization are taken from your session.
2. The source, scope, reason and idempotency key are validated.
3. Retention policies and legal holds are checked.
4. In a single transaction, Afterimage records the request, the tombstone, an audit entry and the dispatch intent.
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

Submitting the same request twice with the same idempotency key returns the original request instead of creating a duplicate. The CLI generates a key automatically; pass `--idempotency-key` to control it.

## Retries and partial failure

Workers retry failed attempts a bounded number of times. Each retry is a new attempt and earlier attempts are kept. A provider acknowledgement is recorded as “provider action reported”, which is not treated as proof of removal until [verification](verification.md) runs.
