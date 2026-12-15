# FAQ

## Does Afterimage delete data itself?

Not through a live product workflow. A partial in-memory request use case exists, but there are no provider connectors or feature API routes. The intended design is to request deletion through each system’s own operation and then check named retrieval paths.

## Is a clear verification proof of erasure?

No. A clear check means no match on a named path at a specific time. See [verification limits](limits.md).

## Why keep a tombstone after deletion?

Tombstones are the intended way for future ingestion and restore workflows to recognize a previously deleted source. Matching and in-memory tombstone records exist, but durable protection and provider-side blocking/quarantine are not implemented.

## Does Afterimage store my documents?

No source document contents are accepted by the source-registration API. When configured, the current feature API persists project and source metadata, including provider references and SHA-256 digests, in PostgreSQL; the schema migration is not yet applied or deployment verified. Use synthetic records for this preview.

## Can I use the dashboard and the CLI together?

Partially. The CLI can create/list projects and list sources through the shared API; the dashboard remains illustrative and is not connected. Deletion, verification, resurrection, and receipt workflows are not exposed through the API.

## What happens when a legal hold applies?

Legal hold handling is a planned safeguard and is not implemented in the current preview.

## Which systems are supported?

See [connectors](connectors.md) for types and capabilities and [availability](availability.md) for the preview.
