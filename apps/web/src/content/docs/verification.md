# Verification

Verification checks, independently of deletion instructions, whether information is present on configured paths. The authenticated API persists verification runs, probe records, per-scope outcomes, and audit events. Optional S3 probes check exact key presence in allowlisted unversioned buckets; that does not test vector, search, cache, conversation memory, or AI retrieval. Other provider probes report `unreachable`. Exact-fingerprint tombstone matching is a separate [resurrection check](resurrection.md) workflow and does not query retrieval systems.

Use `afterimage verification list --project-id <id>` or the dashboard's paginated verification history to review prior persisted runs and their check evidence. The CLI can also inspect an individual run by ID.

## Checks

The intended product checks target retrieval paths such as a vector index or answer cache. The current S3 check only asks whether an exact object key appears in bucket listing. Planned methods include:

- **Identity query**: looks up the known identifiers of the source and its artifacts.
- **Semantic probe**: searches for content similar to the deleted source, using probes that do not contain the source text.
- **Key scan**: scans cache or memory keys that reference the source.

## Results

| Result       | Meaning                                            |
| ------------ | -------------------------------------------------- |
| No match     | This check found nothing at this time on this path |
| Match        | The check found the source or one of its artifacts |
| Inconclusive | The check failed, timed out or lacked coverage     |

Results are classified by deterministic rules. An AI model may help generate probes, but it never decides that deletion succeeded.

## Running verification

```sh
afterimage verification run <deletion-id>
afterimage verification get <run-id>
```

Verification is currently requested manually. There is no scheduler that starts it after provider work.

## Resurrection monitoring

Tombstones stay stored after a request completes. The current API lets an authorized member list tombstones and manually submit SHA-256 digests for exact-match resurrection checks. It does not inspect connector syncs, monitor ingestion, block or quarantine records, or resolve events. Those are intended lifecycle behaviors, not available integrations.

## Limits

A clear check is bounded to its path, method and time. Read [verification limits](limits.md) before relying on results.
