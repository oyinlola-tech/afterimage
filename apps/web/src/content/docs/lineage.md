# Lineage

Lineage answers one question: where did this information go? The current dashboard has no lineage screen. The API can record artifact references and read the registered source graph through tenant-scoped PostgreSQL adapters when configured; source discovery and provider-reported graph data are not connected.

## How lineage is built

1. A client registers a source by provider-scoped identity and SHA-256 digest. Document text is never sent to the registration API.
2. A client registers derived artifacts and their parent identifiers.
3. Afterimage walks the graph from the source to every descendant. Loops and repeated edges are handled safely, so each artifact is counted once.

## Observed and inferred edges

Each edge is labelled:

- **Observed**: a connector reported the relationship directly.
- **Inferred**: Afterimage derived the relationship, for example from a cache key that references a summary.

Inferred edges are shown with lower confidence and are listed separately on receipts.

## Coverage gaps

The stored graph is only as complete as the artifact references submitted by clients. Provider discovery, coverage-gap records, and a lineage UI are not implemented; do not treat a missing edge as evidence that no copy exists.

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

All identifiers above are synthetic.
