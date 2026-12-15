# Quickstart

> **Concept walkthrough:** Afterimage commands and dashboard actions below are illustrative. The CLI, API, connectors and deletion workflows are not implemented, so these steps cannot currently be executed.

This proposed walkthrough uses the fictional company **Larkspur HR** and record `EMP-001`. No step changes data or creates a real receipt.

## 1. Create a project

A project represents one AI application or knowledge environment inside your organization.

```sh
afterimage init --project "HR assistant"
```

In the dashboard, choose **New project** from the workspace switcher.

## 2. Connect your systems

Connect the systems that hold source documents and their derived copies. Start with the source store and the vector store.

```sh
afterimage connect --type object-store --name hr-documents
afterimage connect --type vector-index --name hr-embeddings
```

Each connector reports its [capabilities](connectors.md): whether it can list artifacts, delete them, and be queried for verification.

## 3. Review lineage

Once connectors sync, Afterimage builds the lineage graph for every source.

```sh
afterimage sources list
```

Open a source in the dashboard to see its [lineage](lineage.md): parsed text, chunks, embeddings, index entries and caches, with discovery time for each.

## 4. Request deletion

```sh
afterimage delete --source employee-001 --reason "Erasure request REF-2041"
```

Afterimage validates the scope, checks retention and legal holds, records a tombstone, and returns a request ID such as `DEL-0142`. “Accepted” means recorded, not completed. See [deletion requests](deletion.md).

## 5. Verify

```sh
afterimage verify --request DEL-0142
```

Verification queries each connected retrieval path and classifies every result as no match, match, or inconclusive. See [verification](verification.md).

## 6. Get the receipt

```sh
afterimage receipt DEL-0142
```

The [receipt](receipts.md) lists the scope, every system checked, the method and time of each check, exceptions, holds and stated limitations.

## Next steps

- Automate requests from CI with the [CLI reference](cli.md).
- Set up resurrection monitoring in [verification](verification.md#resurrection-monitoring).
