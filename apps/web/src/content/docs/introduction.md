# Introduction to Afterimage

Afterimage is a data lifecycle security product concept for AI applications. It is being designed to trace where information may have travelled, coordinate deletion across known copies, and check whether it later resurfaces. The current repository contains a marketing site, documentation, synthetic scenarios and illustrative interface mockups; it does not yet perform these workflows.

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

Deleting the original file leaves every derived copy behind. A nightly sync or a backup restore can also bring the original back. Afterimage treats deletion as a lifecycle, not a single API call.

## What Afterimage is designed to do

1. **Maps lineage.** Connectors report each source and the artifacts derived from it, so you can see every known copy.
2. **Records a tombstone.** Every deletion request creates a durable tombstone that outlives the jobs that carry it out.
3. **Coordinates deletion.** Idempotent workers send deletion instructions to each connected system and record every attempt.
4. **Verifies the outcome.** Independent checks query each retrieval path to see whether the information is still retrievable.
5. **Watches for resurrection.** New ingestions and restores are compared against active tombstones.
6. **Issues a receipt.** A scoped receipt lists what was checked, what succeeded, what failed and what remains unverified.

## Two interfaces, one platform

- The [dashboard](dashboard.md) is where you explore lineage, request deletion, monitor progress and inspect evidence.
- The [CLI](cli.md) is where developers connect applications, register sources and automate deletion in their workflows.

The dashboard and CLI are interface concepts. They do not currently connect to an Afterimage API or share live request state.

## Where to go next

- Follow the [quickstart](quickstart.md) to run your first deletion end to end.
- Learn the vocabulary in [core concepts](concepts.md).
- Read [verification limits](limits.md) before sharing a receipt.

See [availability](availability.md) for the implemented repository scope and planned capabilities. All example data in these docs is synthetic, and command examples are illustrative unless a page explicitly says otherwise.
