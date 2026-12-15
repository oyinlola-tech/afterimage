# Security and privacy

Afterimage is intended for sensitive operations. The controls below describe design goals; there is no operational backend or tenant data store in the current preview.

## Tenant isolation

Your organization is derived from your authenticated session on the server. Every read and every change is authorised against that context, and storage queries are scoped to it. Error messages do not reveal whether another tenant’s data exists.

## Data minimisation

Afterimage stores identifiers, versions and relationships, not document contents. Tombstones keep only what is needed to recognise a source if it reappears. Reasons and references must not contain the deleted content.

## Logs

Logs are structured and redact tokens, secrets and identifiers that could reveal content.

## Destructive actions

Deletion requests require authorization, explicit scope and an idempotency key. Every request, attempt and decision is written to the audit log.

## Credentials

Connector credentials stay on the server, are scoped to the capabilities you enable, and are never exposed to the browser.

## Receipts and signing

Receipts are restricted to your organization. Signing keys are never available to application users.

## Responsible disclosure

If you believe you have found a vulnerability, report it privately through the project’s repository security contact rather than opening a public issue.

These controls describe how Afterimage is designed. See [availability](availability.md) for what the preview implements today.
