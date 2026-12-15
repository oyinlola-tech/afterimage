# Availability

Afterimage is in development. The marketing site and dashboard screens are illustrative previews. The API has Cognito-authenticated project create/list and source register/list operations backed by PostgreSQL adapters when configured. The migration is unapplied, users and organization memberships must be provisioned separately, and there is no deployed product backend, connector, or operational deletion workflow.

## In the preview demo

| Capability                           | Status                                           |
| ------------------------------------ | ------------------------------------------------ |
| Landing site and documentation        | Available as a local web app; public deployment is not verified |
| Illustrative RAG scenario and screens | Static previews only, synthetic data |
| Domain use cases                       | Partial in-memory lineage, deletion-request, verification and resurrection code; lifecycle routes are not implemented |
| CLI                                   | `init`, `status`, `doctor`, `project list/create`, and `sources list` exist; build/runtime are not verified; OAuth login is absent |
| API                                   | `GET /api/v1/status`; authenticated project create/list and source register/list are composed in local/Lambda handlers when configured |
| PostgreSQL                            | Initial Drizzle schema/migration and connection helper; project/source/membership/audit adapters exist; migration unapplied and DB behavior unverified |
| Authentication                       | Cognito access-token validation on feature routes; user provisioning, organization membership workflows, and dashboard login are not implemented |
| Connectors                            | Connector models/interfaces exist, but no connector management API or real/simulated provider adapter is implemented |
| Durable deletion and verification     | Not available; tombstones and outcomes are in memory only |
| Receipts and signing                  | Partial code-level receipt path; no durable storage or production key management |
| AWS deployment                        | No resources provisioned or public app verified |

## Planned capabilities

- Dashboard: connect existing previews to shared feature API operations
- CLI: OAuth PKCE login and source, lineage, connector, deletion, verification, resurrection and receipt commands
- One real storage connector and one real vector store connector
- Scheduled verification and resurrection monitoring
- Signed receipts

## Synthetic data

Every record, company, person and identifier shown on this site and in the demo is fictional.
