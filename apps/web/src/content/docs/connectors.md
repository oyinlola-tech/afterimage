# Connectors

Connectors link Afterimage to the systems that store sources and their derived copies.

## Connector types

| Type         | Examples of what it holds              |
| ------------ | -------------------------------------- |
| Object store | Source documents and exports           |
| Database     | Records, parsed text and metadata      |
| Vector index | Embeddings and vector records          |
| Search index | Keyword and hybrid search entries      |
| Cache        | Cached answers and conversation memory |

## Capabilities

Every connector reference can declare `connect`, `health_check`, `discover`, `register`, `delete`, `verify`, `inspect`, and `close` operations. A declaration is operator-supplied metadata, not evidence that a provider is connected or that the operation is implemented. Execution still requires a compatible server-side adapter.

| Capability | Meaning                                                           |
| ---------- | ----------------------------------------------------------------- |
| Inventory  | List sources or artifacts and report lineage                      |
| Delete     | Remove, invalidate, expire or mark artifacts inaccessible         |
| Verify     | Answer identity queries or probes for verification                |
| Watch      | Report new ingestions, syncs and restores for resurrection checks |

If a connector lacks a capability, the affected systems appear as unsupported in scope previews and receipts.

## Adding a connector

The API, CLI, and dashboard can register and list connector metadata for a project, including declared capabilities. Registration stores only a non-secret endpoint reference; it does not validate the provider, discover data, or store credentials. Deletion workers skip references without `delete`; verification records them as unreachable without calling a probe. Only deletion and verification declarations currently affect application execution. The worker's optional S3 adapter uses its AWS role and an explicit bucket allowlist. Other provider operations are not implemented. Integrations must keep secrets server-side and use only the permissions required by their declared capabilities.

## Real and simulated connectors

The worker has a local simulation adapter for connectors with the `simulation` system kind and an optional S3 adapter. The simulation recognizes `simulation://delete`, `simulation://retain`, and `simulation://retain-once`; its results are labeled and it never changes external systems or authoritative deletion status. The S3 adapter accepts exact allowlisted general purpose buckets and tenant/project-prefixed keys, and refuses buckets with enabled or suspended versioning. It has not been deployed or runtime-verified. Other provider kinds remain unsupported. Credentials are supplied by the worker's AWS role, not stored in connector references. See [availability](availability.md).
