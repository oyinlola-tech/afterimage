# Dashboard

The `/console` route is an early operational dashboard. Cognito sign-in, organization and project management, source and audit reads, and a project-scoped deletion lifecycle panel use the shared API and SDK. The panel can create a request, queue execution, run configured verification probes, issue a receipt, and read deletion, tombstone, and exact-fingerprint resurrection records. These browser flows and connected environments have not been runtime-verified. An API acknowledgement does not prove universal erasure.

## Workspace overview

The overview shows project, source, and audit totals returned by the API. The lifecycle panel lists up to one page of deletion, tombstone, and resurrection records for the selected project. Worker attempt timelines and automatically scheduled checks are not shown.

## Sources

The catalog panel can register connector references and source metadata for a project. These are metadata records only: provider credentials are not collected, source bytes are not uploaded, and registering a connector does not connect it. Source registration sends a SHA-256 digest and external reference. The current list displays source names, references, and legal hold, deleted, or active state. Search, connector health, latest version, and last-seen history are not implemented in the console.

## Lineage

The console can record derived-artifact metadata and parent links, then show the source and its recorded artifacts in an accessible list. Teams supply these relationships; Afterimage does not discover them automatically. An interactive graph is not implemented. See [lineage](lineage.md) for the current API and product boundaries.

## Deletion requests

Choose an eligible source and provide a reason to create a request. The current form does not show a full scope preview before creation. Execution is a separate, explicitly confirmed action. Sources on legal hold or already marked deleted are excluded from the request form.

The console reports the API response when work is queued. Per-system attempt timelines and retry controls are not yet shown. Connector acknowledgements and simulation results must not be presented as universal erasure.

## Verification and resurrection

The lifecycle panel can run configured probes and lists exact-fingerprint resurrection matches. It does not monitor ingestion automatically, detect paraphrases, or provide a detailed verification history screen.

## Receipts

The lifecycle panel can issue a receipt and reports its identifier, digest, and signature check result. Receipt detail, JSON download, and sharing are not yet implemented in the console. See [receipts](receipts.md).

## Audit log and accessibility

Audit records are read from the shared API. The current console uses native form controls and buttons; a dedicated accessibility review of the connected lifecycle flows remains pending.
