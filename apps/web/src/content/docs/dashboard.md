# Dashboard

The `/console` route is an early operational dashboard. Cognito sign-in, organization creation/listing, project creation/listing, and reads of source and audit records use the shared API and SDK. Lineage, connectors, deletion, verification, resurrection, receipt, and settings screens described below are product requirements that are not yet implemented in the dashboard. No connected environment has been runtime-verified.

## Workspace overview

The overview shows recent deletion requests, work that has stalled, verification runs that are due and any resurrection events. Counts only reflect real records in your project.

## Sources

Search your source inventory by name, provider or status. Each row shows the connector, the latest version, the last time it was seen and whether a deletion is in progress.

## Lineage

Open a source to see its [lineage](lineage.md) as an interactive graph. Every graph also has a keyboard-friendly list view. Select any artifact to see its type, owning system, last observed time and how it was discovered.

## Deletion requests

Start a request from a source page. Before you confirm, the dashboard shows:

- every artifact and system in scope,
- retention and legal hold decisions,
- systems that cannot be deleted from or verified automatically.

After you confirm, the request page shows each attempt per system with its state: queued, running, retrying, succeeded, failed, unsupported or held.

## Verification and resurrection

The verification tab lists each check with its retrieval path, method, time and result. The resurrection tab lists any later ingestion that matched a tombstone, with its source, path, time and disposition.

## Receipts

Every request has a receipt page. Download it as JSON or share a link with an authorized colleague. See [receipts](receipts.md).

## Audit log

Every destructive action and security-relevant read is recorded with the actor, time and subject, without document contents.

## Accessibility

All graph interactions have keyboard alternatives, status changes are announced to screen readers, and states never rely on color alone.
