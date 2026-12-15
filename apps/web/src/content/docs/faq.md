# FAQ

## Does Afterimage delete data itself?

Not yet. The API can record a scoped deletion request and tombstone, but it does not call provider systems or verify retrieval. Provider connectors and background execution are not implemented.

## Is a clear verification proof of erasure?

No. A clear check means no match on a named path at a specific time. See [verification limits](limits.md).

## Why keep a tombstone after deletion?

The deletion request API records a tombstone in the same tenant-scoped PostgreSQL transaction when configured. Matching, ingestion enforcement, and provider-side blocking/quarantine are not implemented.

## Does Afterimage store my documents?

No source document contents are accepted by the source-registration API. When configured, the current feature API persists project and source metadata, including provider references and SHA-256 digests, in PostgreSQL; the schema migration is not yet applied or deployment verified. Use synthetic records for this preview.

## Can I use the dashboard and the CLI together?

Partially. The CLI can create/list catalog records, record/read lineage, and request/read deletion through the shared API; the dashboard remains illustrative and is not connected. Verification, resurrection, and receipt workflows are not exposed through the API.

## What happens when a legal hold applies?

Legal hold handling is a planned safeguard and is not implemented in the current preview.

## Which systems are supported?

See [connectors](connectors.md) for types and capabilities and [availability](availability.md) for the preview.
