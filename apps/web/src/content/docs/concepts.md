# Core concepts

These terms appear throughout the dashboard, the CLI and receipts.

## Organization

The security boundary for all data in Afterimage. Your organization is always derived from your signed-in session, never from a value you type.

## Project

An AI application or knowledge environment inside an organization, such as an HR assistant or a support bot.

## Connector

A configured integration with a system that stores sources or derived copies. Each connector declares its capabilities. See [connectors](connectors.md).

## Source

The original object, such as a document in object storage, identified by its provider-scoped identity and version.

## Artifact

Any representation derived from a source: parsed text, chunk, embedding, index entry, cache entry, summary, conversation memory or backup reference.

## Lineage

The graph of parent and child relationships between a source and its artifacts. Each edge records whether it was observed or inferred, and when.

## Deletion request

Your intent to delete a source, with an explicit scope and a reason or reference that does not contain the document contents.

## Tombstone

A durable record created with every deletion request. It holds only the minimum identity needed to recognize the source if it reappears, and it is kept after the request finishes.

## Attempt

One provider operation, such as deleting embeddings from a vector index. Retries create new attempts; earlier attempts are never erased.

## Verification check

A named query against one retrieval path at one point in time, with a classified result.

## Resurrection event

A later ingestion, sync or restore that matches an active tombstone.

## Receipt

A canonical summary of one deletion request and the evidence behind it, including its limitations.

## Outcome vocabulary

| Outcome               | Meaning                                            | Does not imply                                  |
| --------------------- | -------------------------------------------------- | ----------------------------------------------- |
| Source removed        | The source system no longer serves the source      | Derived copies or backups are gone              |
| Derivatives handled   | Named, discovered derivatives were acted on        | Undiscovered copies do not exist                |
| Retrieval check clear | A named check found no match at a given time       | Physical erasure, or that every prompt is clear |
| Tombstone active      | Future ingestion is compared against this deletion | Every connector enforces it already             |
| Retained or held      | A policy or legal hold delays or blocks deletion   | Deletion is complete                            |
