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

The API can register and list connector metadata for a project. Registration stores only a non-secret endpoint reference; it does not validate the provider, connect to it, or discover data. Credential storage and provider operations are not implemented. When added, secrets must remain server-side, and integrations should use only permissions required by their declared capabilities.

## Real and simulated connectors

No live or simulated connector operations are implemented in the current preview. The current API supports connector inventory metadata only; the capability descriptions above are proposed design. See [availability](availability.md).
