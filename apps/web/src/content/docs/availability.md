# Availability

Afterimage is in development. The marketing site is available as a local app; there is no verified public deployment. The authenticated API, CLI, and first dashboard slice are implemented in source, but no production environment or PostgreSQL migration has been verified.

## Current implementation

| Capability | Status |
| --- | --- |
| Marketing site | Existing responsive site; no public deployment verified |
| Dashboard | Cognito sign-in, organization/project setup, connector/source metadata, registered lineage, audit history, deletion lifecycle, scoped retries, verification history, resurrection records, and receipt details/download use the shared API and SDK. Provider connection management, settings, and connected runtime remain incomplete or unverified. |
| API and CLI | Tenant-authenticated API and CLI cover organizations, projects, connector references, sources, artifact lineage, deletion request/list/read/queue/attempts/retries, verification run/read/list, resurrection check/list, receipts, tombstones, and audit history. Runtime and database behavior are unverified. |
| Persistence | Drizzle schema and ordered SQL migrations cover catalog and lifecycle records. The migrations have not been applied to a database. |
| Deletion worker | SQS publisher, worker, Lambda handler, queue/DLQ template, and non-production simulation exist in source. AWS resources have not been deployed. |
| S3 adapter | Optional allowlisted object deletion and exact object-key presence checks for unversioned general purpose buckets. Not deployed or runtime-verified. Presence checks do not query downstream AI retrieval. |
| Resurrection | Manual SHA-256 fingerprint matching against tombstones. No ingestion watcher, paraphrase detection, quarantine, or automatic blocking. |
| Receipts | Persisted canonical HMAC-signed snapshots when configured. Not KMS-backed and do not prove physical erasure. |

## Not yet verified

No database migration execution, Cognito runtime, end-to-end browser or CLI session, AWS deployment, public URL, or GitHub Actions result for the current uncommitted revision has been verified. Local automated checks are prohibited by the project handbook; run them in GitHub Actions and inspect the exact revision's results.

All example records and people are synthetic. Read [verification limits](verification.md) before relying on any outcome.
