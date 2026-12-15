# FAQ

## Does Afterimage delete data itself?

Not yet. These are planned workflows; the current product is a concept preview and has no operational connectors. The intended design is to request deletion through each system’s own operation and then check named retrieval paths.

## Is a clear verification proof of erasure?

No. A clear check means no match on a named path at a specific time. See [verification limits](limits.md).

## Why keep a tombstone after deletion?

The design uses tombstones so future ingestion and restore workflows could recognize a previously deleted source. Tombstone behavior is not implemented yet.

## Does Afterimage store my documents?

There is no Afterimage backend storing customer documents or metadata today. The planned design minimizes retained data and uses references needed for recognition.

## Can I use the dashboard and the CLI together?

Not currently. The dashboard and CLI are static interface concepts; no shared API or live state is implemented.

## What happens when a legal hold applies?

Legal hold handling is a planned safeguard and is not implemented in the current preview.

## Which systems are supported?

See [connectors](connectors.md) for types and capabilities and [availability](availability.md) for the preview.
