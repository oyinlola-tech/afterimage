# Introduction to Afterimage

Afterimage is a data lifecycle security product for AI applications. It is being built to trace where information may have travelled, coordinate deletion across known copies, and check whether it later resurfaces. The current API supports project and source inventory operations, backed by early PostgreSQL adapters when configured. Lifecycle use cases remain partial and in-memory, no provider connector is implemented, and the screens on this site remain illustrative.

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

1. **Maps lineage.** Connected providers can report sources and derived artifacts; coverage is limited to what they expose.
2. **Records a tombstone.** A durable tombstone is the design goal; current tombstone code uses in-memory storage.
3. **Coordinates deletion.** Workers should send deletion instructions and record attempts; provider workers are not implemented.
4. **Verifies the outcome.** Independent checks should query named retrieval paths; the current API has no verification endpoint.
5. **Watches for resurrection.** Matching logic exists in memory; scheduled ingestion protection is not implemented.
6. **Issues a receipt.** Partial receipt code can summarize stored checks; it is not yet available through a durable API.

## Two interfaces, one platform

- The [dashboard](dashboard.md) is where you explore lineage, request deletion, monitor progress and inspect evidence.
- The [CLI](cli.md) is where developers connect applications, register sources and automate deletion in their workflows.

The dashboard is an interface concept. The CLI can create/list projects and list sources through the shared API; it still lacks OAuth login. Lifecycle data and deletion workflows are not connected between the clients.

## Where to go next

- Follow the [quickstart](quickstart.md) to configure the current API and CLI slice.
- Learn the vocabulary in [core concepts](concepts.md).
- Read [verification limits](limits.md) before sharing a receipt.

See [availability](availability.md) for the implemented repository scope and planned capabilities. All example data in these docs is synthetic, and command examples are illustrative unless a page explicitly says otherwise.
