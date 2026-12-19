# Security and privacy

Afterimage is intended for sensitive operations. These are engineering requirements, not guarantees of the current preview. Feature routes, identity-provider integration, and durable tenant storage are not deployed.

## Tenant isolation

Feature API routes authenticate Cognito access tokens, check membership for the requested organization, and scope PostgreSQL operations to that tenant when configured. The migration includes row-level tenant policies. Identity and membership provisioning, migration application, cloud deployment, and production enforcement have not been verified.

## Data minimisation

The target data model stores identifiers, versions and relationships rather than source document bodies. Current examples are synthetic; no deployed customer data store exists. Reasons and references should not contain deleted content.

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
