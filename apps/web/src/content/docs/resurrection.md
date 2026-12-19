# Resurrection checks

Afterimage compares SHA-256 fingerprints with project tombstones. An exact match creates a tenant-scoped resurrection event and audit record. Catalog API attempts to register a source with a tombstoned fingerprint or add an artifact to a tombstoned source are blocked and recorded. These API guards do not block writes made directly to external providers and do not monitor connector traffic automatically. The API accepts digests only; it does not accept source contents, inspect documents, or detect paraphrases.

The explicit check is an authenticated API/CLI operation. The dashboard can list resulting exact matches. Automatic connector monitoring, scheduled checks, external-provider quarantine, and event resolution are not implemented. A matching fingerprint signals that a known identifier was observed again; it does not prove which provider contains the data or whether that data is retrievable.

```sh
afterimage resurrection check \
  --project-id <project-id> \
  --fingerprint-digest <sha256-digest> [<another-sha256-digest>...]

afterimage resurrection list --project-id <project-id>
```

The event response identifies the source and tombstone but omits the fingerprint digest. Events are ordered newest first and can be paginated with `--limit` and `--offset`. The database migration and PostgreSQL behavior have not yet been verified.
