# Lineage

Lineage describes the registered path from a source to its derived artifacts. The dashboard can record artifact references and parent links through the shared API, then explore them in a layered graph and an accessible, searchable list. The graph preserves branching and multiple parent links. Selecting an artifact shows recursively linked upstream and downstream artifacts. These relationships are supplied by a client or operator; Afterimage does not discover them automatically.

## How lineage is built

1. A client registers a source by provider-scoped identity and SHA-256 digest. Document text is never sent to the registration API.
2. A client or operator registers derived artifacts and their parent identifiers from the CLI or dashboard.
3. Afterimage walks the graph from the source to its descendants. Loops and repeated edges are handled safely, so each artifact is counted once.

The current API stores parent identifiers but does not store discovery method or confidence. The UI must not claim an edge was directly observed or inferred unless that evidence is added separately.

## Intended provenance model

The product model distinguishes:

- **Observed**: a connector reported the relationship directly.
- **Inferred**: Afterimage derived the relationship, for example from a cache key that references a summary.

Inferred edges should be shown with lower confidence and listed separately on receipts when provenance support is implemented.

## Coverage gaps

The stored relationships are only as complete as the artifact references submitted by clients. Provider discovery and coverage-gap records are not implemented; do not treat a missing edge as evidence that no copy exists. Search and type filters highlight matching graph nodes while the accessible list narrows to matching records.

## Example

| Artifact           | System       | Discovery |
| ------------------ | ------------ | --------- |
| `employee-001.pdf` | Object store | Observed  |
| Parsed text        | Parser       | Observed  |
| 24 chunks          | Chunker      | Observed  |
| 24 embeddings      | Vector index | Observed  |
| Search entries     | Search index | Observed  |
| Summary            | LLM pipeline | Observed  |
| 3 cached answers   | Answer cache | Inferred  |

All identifiers above are synthetic. The table illustrates a possible pipeline; it is not generated from current system integrations.
