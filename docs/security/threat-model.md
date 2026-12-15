# Threat model

This is an initial product threat model. The controls below are requirements to implement and verify; they are not claims that the current scaffold is secure or production-ready.

## Assets

- Tenant identities, users, projects, connector credentials and provider configuration.
- Source/artifact identifiers, lineage graphs, deletion requests, tombstones, attempts and audit records.
- Verification probes/results, resurrection events, receipts and signing keys.
- Queue messages, database credentials, AWS roles, logs and deployment configuration.

The first demo should contain only synthetic records. Avoid real employee data or production credentials.

## Trust boundaries

1. Browser to Next.js/server boundary.
2. Authenticated tenant context to application use cases.
3. Application services to repositories/database.
4. Application/worker to queues and external providers.
5. Evidence generation to KMS signing and receipt consumers.
6. Build/deploy pipeline to AWS environments.

## Main threats and required controls

| Threat                                                | Impact                                     | Required controls                                                                                                                                            |
| ----------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Caller changes organization/project IDs               | Cross-tenant disclosure or deletion        | Derive tenant from trusted auth context; authorize every object; tenant-scope repository operations and test isolation                                       |
| Forged or replayed deletion requests                  | Unauthorized/duplicate destructive actions | Authentication, centralized permission checks, validated explicit scope, idempotency, audit trail, rate limits and confirmation                              |
| Incomplete lineage inventory                          | Residual data falsely treated as handled   | Record discovery provenance/freshness/confidence; name systems checked; preserve unknown/uncovered scope in status and receipt                               |
| Duplicate, delayed or partial worker execution        | Repeated effects or inconsistent status    | Idempotent provider operations, bounded retry, concurrency/lease control, per-attempt records, DLQ/manual review and reconciliation                          |
| Re-ingestion or backup restore recreates deleted data | Deleted content becomes retrievable again  | Durable tombstones, connector checks on ingest/restore, resurrection events, explicit quarantine/re-delete policy and follow-up verification                 |
| Sensitive content or credentials enter logs           | Privacy breach and credential compromise   | Structured redacted logs, no document bodies/tokens/secrets, access controls and retention limits                                                            |
| Empty retrieval result is overstated as erasure       | False assurance and compliance risk        | Scope/time/method-specific result labels; separate retrieval inaccessibility, provider acknowledgement, backup retention and physical erasure                |
| Receipt payload altered or misattributed              | Evidence loses integrity                   | Canonical versioned payload, KMS asymmetric signature where deployed, key/algorithm metadata, authorization and audit; signature does not prove omitted work |
| Queue or provider outage                              | Requests stall or outcomes become unknown  | Timeouts, bounded retries, dead-letter path, monitoring/alerting, visible unknown/partial state and manual reconciliation                                    |
| Credentials or admin access leak to browser           | Full environment compromise                | Server-only secrets, least-privilege IAM, scoped roles, rotation, no client-side AWS credentials                                                             |

## Data handling principles

- Minimize identifiers and keep document contents out of tombstones, logs, and receipts unless strictly required.
- Encrypt transport and stored data using supported platform controls; define access and retention separately for evidence and source content.
- Apply retention/legal-hold policy before dispatch and record the policy decision.
- Restrict receipts to their tenant and authorized recipients; protect signing keys from application users.
- Set request size and frequency limits and validate external input with shared schemas.
- Record security-relevant reads and all destructive actions without logging sensitive payloads.

## Completion vocabulary

Do not use one `deleted` boolean for all states. Distinguish source action, derivative action, retrieval checks, physical erasure evidence, and retained/held records. A provider acknowledgement is not a universal guarantee. An empty query is time- and path-bounded. A signature establishes integrity of signed bytes under a key, not truth or completeness of the content.

## Verification work still required

Before production use, test cross-tenant access, authorization bypass, duplicate requests, concurrent workers, retries after partial failure, tombstone persistence, restore/re-ingestion handling, receipt tampering, KMS access boundaries, log redaction, provider timeouts, and retention/hold behavior. Tests and production builds are required to run in GitHub Actions for this project; do not run automated checks locally.
