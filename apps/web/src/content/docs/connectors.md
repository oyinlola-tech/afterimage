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

Every connector declares what it can do. Afterimage only relies on declared capabilities.

| Capability | Meaning                                                           |
| ---------- | ----------------------------------------------------------------- |
| Inventory  | List sources or artifacts and report lineage                      |
| Delete     | Remove, invalidate, expire or mark artifacts inaccessible         |
| Verify     | Answer identity queries or probes for verification                |
| Watch      | Report new ingestions, syncs and restores for resurrection checks |

If a connector lacks a capability, the affected systems appear as unsupported in scope previews and receipts.

## Adding a connector

Connector management endpoints and credential storage are not implemented yet. When added, secrets will be stored server-side, and integrations will use only the permissions their declared capabilities require.

## Real and simulated connectors

No live or simulated connectors are implemented in the current preview. Connector types and behaviors on this page describe the proposed design only. See [availability](availability.md).
