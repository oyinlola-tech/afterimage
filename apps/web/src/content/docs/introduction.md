# Introduction to Afterimage

Afterimage is a data lifecycle security product for AI applications. It is being built to trace where information may have travelled, coordinate deletion across known copies, and check whether it later resurfaces. Its current API records project, connector, source, artifact-lineage, and deletion-request metadata through PostgreSQL adapters when configured. Execution is limited to an explicitly labeled local simulation; verification records unreachable probe outcomes until provider probes are implemented. The screens on this site remain illustrative.

> Deletion isn’t done until it stays gone.

## Why deleting the source is not enough

When an AI assistant ingests a document, it rarely keeps just one copy. A single source document typically becomes:

- parsed text,
- dozens of chunks,
- embeddings and vector records,
- search index entries,
- generated summaries,
- cached answers and conversation memory,
- backup copies that can be restored later.

Deleting the original file may leave derived copies behind. A sync or backup restore may also recreate data. Afterimage treats deletion as a lifecycle, not a single API call.

## What Afterimage is designed to do

1. **Records lineage.** The API stores source and derived-artifact references submitted by clients. Provider discovery and automatic lineage collection are not implemented.
2. **Records a tombstone.** The deletion API records the request scope and tombstone in PostgreSQL when configured; downstream enforcement depends on worker and connector configuration.
3. **Queues deletion work.** The API stores pending attempts and durable job IDs, then publishes to SQS when configured. Worker and SQS handler code exists but is not deployed.
4. **Records verification.** The API persists verification runs. An optional S3 probe checks exact object-key presence in allowlisted unversioned buckets; it does not check vector, search, cache, or AI retrieval. Other probes remain unreachable.
5. **Checks for resurrection.** An authenticated operation compares observed SHA-256 fingerprints with persisted tombstones and records exact matches; scheduled ingestion protection is not implemented.
6. **Issues a receipt.** The authenticated API stores signed HMAC receipt snapshots of recorded scope, attempts, and verification history. Receipts do not contain provider evidence or prove physical erasure.

## Two interfaces, one platform

- The [dashboard](dashboard.md) supports organization/project setup, source and connector metadata, registered lineage inspection, audit history, and deletion, verification, resurrection, and receipt workflows through the shared API. Connected service behavior and browser runtime remain unverified.
- The [CLI](cli.md) is where developers connect applications, register sources and automate deletion in their workflows.

The CLI uses the shared API for catalog, lineage, deletion, verification, resurrection, and receipt operations. Both clients use the same API, contracts, permissions, and tenant-scoped persistence when configured.

## Where to go next

- Follow the [quickstart](quickstart.md) to configure the current API and CLI slice.
- Learn the vocabulary in [core concepts](concepts.md).
- Read [verification limits](limits.md) before sharing a receipt.

See [availability](availability.md) for the implemented repository scope and planned capabilities. All example data in these docs is synthetic, and command examples are illustrative unless a page explicitly says otherwise.
