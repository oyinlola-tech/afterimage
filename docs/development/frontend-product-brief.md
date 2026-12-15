# Frontend product brief for the Afterimage app

This document is a handoff for implementing the frontend. It describes user needs and backend-facing states without prescribing the visual style. You can choose the visual language and component design yourself.

## Product and target user

Afterimage helps a security, privacy, or AI platform operator understand whether a deletion request has been carried through the copies created by a knowledge application and whether those copies later reappear. The first product slice is a fictional enterprise retrieval-augmented generation (RAG) knowledge base containing synthetic employee documents.

The user needs an accountable workflow, not a generic admin CRUD dashboard. The core question is: “What was in scope, what happened in each system, what did we check, and what can we honestly conclude?”

## Main user journey

1. Enter a workspace/project and review connected source systems.
2. Find a source record and inspect its versions and derived lineage.
3. Select a deletion scope and see affected systems plus any retention/legal-hold constraints.
4. Confirm a request and receive a stable request ID.
5. Follow asynchronous attempts and retryable failures.
6. Inspect verification checks and their coverage limits.
7. Review any later resurrection event and its disposition.
8. Export/read a receipt that names its evidence, checked systems, timestamps, exceptions, and limitations.

## Screens and purpose

| Screen                  | User question                           | Primary content                                                                                   |
| ----------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Workspace overview      | What needs attention?                   | Recent requests, stalled work, verification due, resurrection events; only show real counts       |
| Projects / connectors   | What systems are connected and healthy? | Provider, capability, sync time, connection state, permission state                               |
| Sources                 | What source can I investigate?          | Search, source identity, owner/project, version, origin, status, last seen                        |
| Source detail / lineage | Where did this information propagate?   | Source and derived artifacts; provider/type/status/time; discovery provenance and gaps            |
| New deletion request    | What exactly will this request cover?   | Scope preview, systems and capabilities, policy/hold result, confirmation, idempotency behavior   |
| Request detail          | What is happening now?                  | Request state, per-system attempts, timestamps, retry state, safe retry/cancel where allowed      |
| Verification run        | What did we check?                      | Retrieval paths, probe type, run time, result class, coverage and inconclusive reasons            |
| Resurrection event      | What returned, and what should happen?  | Matched tombstone, source/path, observed time, blocked/quarantined/review disposition, follow-up  |
| Receipt                 | What evidence can I share?              | Request scope, evidence refs, systems/actions/checks, signature metadata, exceptions, limitations |

## State language

Use explicit labels that do not collapse different facts into one green “done” state:

- **Draft:** not submitted.
- **Blocked by policy/hold:** recorded decision; deletion work was not dispatched for blocked scope.
- **Accepted:** request and tombstone recorded; provider actions may not have started.
- **Queued / running / retrying:** asynchronous work is in progress.
- **Partially complete:** some named systems succeeded and others failed, were unsupported, or remain unknown.
- **Provider action reported:** a provider acknowledged the action; this is not automatically proof of physical erase.
- **Retrieval check clear:** a named query/probe found no match at a particular time and scope.
- **Inconclusive:** a check failed, timed out, or lacked coverage.
- **Resurrection detected:** a later ingest/restore matched a tombstone.
- **Receipt available:** evidence summary exists; inspect its scope and caveats.

Only use **physically erased** when the storage/provider offers a defined process and evidence that supports that precise statement.

## Data concepts the UI should expose

- **Organization / tenant:** security boundary; derive authority from authenticated session.
- **Project:** an application or knowledge environment within an organization.
- **Connector:** configured integration with a provider and explicit supported capabilities.
- **Source:** original external object with provider-scoped identity and versions.
- **Artifact:** source or derived representation such as parsed text, chunk, embedding, index entry, cache, summary, conversation memory, or backup reference.
- **Lineage edge:** observed or inferred parent-child relationship; include provenance/confidence.
- **Deletion request:** user intent and explicit scope.
- **Tombstone:** durable record used to detect/block later re-ingestion.
- **Attempt:** one provider operation/retry with status and safe error classification.
- **Verification run/probe/result:** what retrieval test was run and its result at a specific time.
- **Resurrection event:** a later observation that matches a tombstone.
- **Evidence record / receipt:** immutable or append-only account of observed work and its limits.
- **Retention/legal hold:** policy that can block, delay, or constrain deletion.

## Interaction and accessibility expectations

- Keep the current tenant/project visible and make switching explicit.
- Explain the effect and irreversibility of destructive actions before confirmation.
- Avoid exposing whether another tenant's source exists; permission failures should not leak cross-tenant metadata.
- Provide keyboard-operable alternatives to graph interactions and meaningful status text for screen readers.
- Distinguish stale data from current data using observation timestamps.
- Offer recovery actions only when the backend supports them; never render an optimistic retry as a successful deletion.
- Keep source contents out of logs and avoid displaying them by default. Synthetic demo records should be visibly identified as synthetic.
- Support narrow screens, long IDs, empty states, loading states, provider errors, and partial success.

## Suggested frontend contract boundary

Prefer typed API responses shared through `packages/contracts`. Keep UI view models separate from server-only details. A deletion request response should at minimum identify the request and its initial state; a detail response should provide per-system attempts, verification summaries, and allowed actions. A receipt response must include explicit scope and limitations. Add concrete field names and schemas only when the backend model is agreed; do not invent fields in the UI and treat them as API guarantees.

## Demo storytelling

A concise walkthrough can show one synthetic source, expand its lineage, request deletion, show an asynchronous provider outcome, run a retrieval check, demonstrate a later re-ingestion being caught by its tombstone, and finish on the scoped receipt. If any stage is simulated, label it clearly in the interface and narration. This story maps to the contest's craft, usefulness, originality, and storytelling criteria without implying unsupported production coverage.
