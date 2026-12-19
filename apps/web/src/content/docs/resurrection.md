# Resurrection checks

Afterimage can compare observed SHA-256 fingerprints with tombstones recorded for a project. An exact match creates a tenant-scoped resurrection event and audit record. The API accepts digests only; it does not accept source contents, inspect documents, detect paraphrases, or block ingestion.

The check is currently an authenticated API/CLI operation. Automatic connector monitoring, scheduled checks, quarantine, and event resolution are not implemented. A matching fingerprint signals that a known identifier was observed again; it does not prove which provider contains the data or whether that data is retrievable.

```sh
afterimage resurrection check \
  --project-id <project-id> \
  --fingerprint-digest <sha256-digest> [<another-sha256-digest>...]

afterimage resurrection list --project-id <project-id>
```

The event response identifies the source and tombstone but omits the fingerprint digest. Events are ordered newest first and can be paginated with `--limit` and `--offset`. The database migration and PostgreSQL behavior have not yet been verified.
