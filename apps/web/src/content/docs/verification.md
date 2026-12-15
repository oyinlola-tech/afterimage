# Verification

Verification is designed to check, independently of deletion instructions, whether information is retrievable on named paths. Partial probe interfaces and in-memory result classification exist; no provider probe or feature API is available yet.

## Checks

Each check targets one retrieval path, such as a vector index or an answer cache, and uses one method:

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
afterimage verify --request DEL-0142
```

Verification also runs automatically after provider work finishes, and again on a schedule you choose.

## Resurrection monitoring

Tombstones stay active after a request completes. When a connector syncs, ingests or restores data, Afterimage compares new sources and artifacts against active tombstones. A match creates a **resurrection event** with the source, path and time. The tombstone is never cleared silently; you decide whether to block, quarantine or delete again, and verification runs again afterwards.

## Limits

A clear check is bounded to its path, method and time. Read [verification limits](limits.md) before relying on results.
