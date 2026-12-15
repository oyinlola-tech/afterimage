# Lineage

Lineage answers one question: where did this information go? The current UI is illustrative; a multi-parent traversal and in-memory artifact commands exist, but source discovery and provider-reported graph data are not connected.

## How lineage is built

1. A connector discovers a source and records its provider-scoped identity and version. Document text is never used as an identifier.
2. Parsers and downstream systems report the artifacts they create and their parent.
3. Afterimage walks the graph from the source to every descendant. Loops and repeated edges are handled safely, so each artifact is counted once.

## Observed and inferred edges

Each edge is labelled:

- **Observed**: a connector reported the relationship directly.
- **Inferred**: Afterimage derived the relationship, for example from a cache key that references a summary.

Inferred edges are shown with lower confidence and are listed separately on receipts.

## Coverage gaps

Lineage is only as complete as the connected systems. When a system is not connected, or a connector cannot list its contents, Afterimage records a **coverage gap** rather than assuming nothing is there. Gaps appear on the lineage page, in deletion scope previews and on receipts.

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
