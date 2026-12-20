# FAQ

## Does Afterimage delete data itself?

An optional S3 worker adapter can delete an allowlisted object in an unversioned general purpose bucket. The API also records scoped requests and tombstones, and the worker records provider outcomes. No cloud runtime has been deployed or verified. S3 object presence does not establish AI retrieval status, and a provider acknowledgement does not prove physical erasure.

## Is a clear verification proof of erasure?

No. A clear check means no match on a named path at a specific time. See [verification limits](limits.md).

## Why keep a tombstone after deletion?

The deletion request API records a tombstone in the same tenant-scoped PostgreSQL transaction when configured. Manual exact-fingerprint matching is available. Automatic ingestion monitoring, enforcement, and provider-side blocking/quarantine are not implemented.

## Does Afterimage store my documents?

No source document contents are accepted by the source-registration API. When configured, the current feature API persists project and source metadata, including provider references and SHA-256 digests, in PostgreSQL; the schema migration is not yet applied or deployment verified. Use synthetic records for this preview.

## Can I use the dashboard and the CLI together?

Yes, in source: both use the shared API and SDK for the same tenant-scoped records. The dashboard includes deletion actions, attempt history, persisted verification history, exact-fingerprint resurrection records, and receipt details. Runtime against configured Cognito/PostgreSQL and browser/CLI end-to-end behavior remain unverified. Optional S3 checks report exact object-key presence only, other verification probes are unreachable, and resurrection checks are manual rather than automatic.

## What happens when a legal hold applies?

Owners and administrators can set or release a source legal hold from the dashboard or CLI. State changes are audited and serialized with deletion request creation. Provider retention/Object Lock policies are not preflighted by the S3 adapter; provider errors are retried and eventually recorded as failure.

## Which systems are supported?

See [connectors](connectors.md) for types and capabilities and [availability](availability.md) for the preview.
