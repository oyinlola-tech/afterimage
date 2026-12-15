# Availability

Afterimage is in development. The marketing site and dashboard screens are illustrative previews. The API has Cognito-authenticated project and connector metadata create/list, source register/list, artifact lineage record/read, and deletion request create/read operations backed by PostgreSQL adapters when configured. The migration is unapplied, users and organization memberships must be provisioned separately, and there is no deployed product backend, provider connector, deletion execution, or verification workflow.

## In the preview demo

| Capability                           | Status                                           |
| ------------------------------------ | ------------------------------------------------ |
| Landing site and documentation        | Available as a local web app; public deployment is not verified |
| Illustrative RAG scenario and screens | Static previews only, synthetic data |
| Domain use cases                       | Lineage and deletion request/read routes use tenant-scoped PostgreSQL adapters when configured; verification and resurrection remain partial/in-memory and have no feature routes |
| CLI                                   | `init`, `status`, `doctor`, project, connector, source, lineage, and deletion request/read commands exist; provider execution is absent; build/runtime are not verified; OAuth login is absent |
| API                                   | `GET /api/v1/status`; authenticated project, connector metadata, source, artifact lineage, and deletion request/read operations are composed in local/Lambda handlers when configured |
| PostgreSQL                            | Initial Drizzle schema/migration and connection helper; project/connector/source/artifact/lineage-edge/deletion/tombstone/membership/audit adapters exist; migration unapplied and DB behavior unverified |
| Authentication                       | Cognito access-token validation on feature routes; user provisioning, organization membership workflows, and dashboard login are not implemented |
| Connectors                            | Tenant-scoped metadata registration/listing is implemented; no real/simulated provider adapter or credential store is implemented |
| Durable deletion and verification     | Request/scope/tombstone persistence exists when configured; provider attempts and verification remain unavailable |
| Receipts and signing                  | Partial code-level receipt path; no durable storage or production key management |
| AWS deployment                        | No resources provisioned or public app verified |

## Planned capabilities

- Dashboard: connect existing previews to shared feature API operations
- CLI: OAuth PKCE login and lineage, deletion, verification, resurrection and receipt commands
- One real storage connector and one real vector store connector
- Scheduled verification and resurrection monitoring
- Signed receipts

## Synthetic data

Every record, company, person and identifier shown on this site and in the demo is fictional.
