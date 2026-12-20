# Dashboard

The `/console` route is an early operational dashboard. Cognito sign-in, organization and project management, source and audit reads, and a project-scoped deletion lifecycle panel use the shared API and SDK. The panel can create a request, queue execution, run configured verification probes, issue a receipt, and read deletion, tombstone, and exact-fingerprint resurrection records. These browser flows and connected environments have not been runtime-verified. An API acknowledgement does not prove universal erasure.

## Workspace overview

The overview shows project, source, and audit totals returned by the API. Deletion requests, tombstones, resurrection matches, and verification runs have independent API-backed page controls. Worker attempt timelines are available per deletion request; automatically scheduled checks are not implemented.

## Sources

The catalog panel can register connector references and source metadata for a project. These are metadata records only: provider credentials are not collected, source bytes are not uploaded, and registering a connector does not connect it. Source registration sends a SHA-256 digest and external reference. Organization owners and administrators can set or release source legal holds; each state change is audited. Project connectors and sources are shown in API-backed pages with total counts; the connector selector follows the current connector page. Search, connector health, latest version, and last-seen history are not implemented in the console.

## Lineage

The console can record derived-artifact metadata and parent links, then show a layered graph of the registered source and artifact relationships alongside an accessible list. Select an artifact to inspect its details and recursively related upstream and downstream records. Search and type filters highlight matching graph nodes and narrow the list; connected nodes are highlighted. Every relationship is supplied by a client or operator. Afterimage does not discover them automatically. See [lineage](lineage.md) for the current API and product boundaries.

## Deletion requests

Choose an eligible source to load an authenticated preview of its registered descendant artifacts and request blockers before entering a reason. The preview excludes unregistered copies and systems; the API recalculates scope when the request is recorded. Execution is a separate, explicitly confirmed action. Sources on legal hold or already marked deleted are excluded from the request form.

The console reports the API response when work is queued and can refresh the persisted attempt/job timeline. It offers a scoped retry only for the latest failed, retained, or unsupported outcomes; successful and pending scopes are excluded. Simulation outcomes are labelled as simulated and state that no provider was called. A connector acknowledgement does not prove universal erasure.

## Verification and resurrection

The lifecycle panel can run configured probes and lists persisted verification runs with their recorded per-artifact observations. The list is paginated and remains available after page refresh. It also lists exact-fingerprint resurrection matches. It does not monitor ingestion automatically, detect paraphrases, or probe unconfigured retrieval systems.

## Receipts

The lifecycle panel can issue a receipt, display its stored v3 scope, connector coverage, attempts, verification history, limitations, digest and signature checks, and download the API-returned record as JSON. Older payloads remain downloadable even when the console cannot summarize them. Receipt sharing is not implemented. See [receipts](receipts.md).

## Audit log and accessibility

Audit records are read from the shared API. The current console uses native form controls and buttons; a dedicated accessibility review of the connected lifecycle flows remains pending.
