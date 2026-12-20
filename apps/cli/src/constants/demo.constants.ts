import { ArtifactKind, SIMULATED_CONNECTOR_ENDPOINTS } from "@afterimage/contracts";

export const DEMO_ORGANIZATION_NAME = "Demo Enterprise";
export const DEMO_PROJECT_NAME = "Enterprise Knowledge Assistant";
export const DEMO_PROJECT_DESCRIPTION = "Synthetic AI document lifecycle scenario";
export const DEMO_SOURCE = {
  name: "Synthetic employee-001",
  externalRef: "synthetic://employee-001/document",
  fingerprintInput: "afterimage-demo:employee-001:synthetic-document-v1",
} as const;

export const DEMO_CONNECTORS = {
  source: { name: "Synthetic source store", endpointRef: SIMULATED_CONNECTOR_ENDPOINTS.Delete },
  pipeline: { name: "Synthetic processing pipeline", endpointRef: SIMULATED_CONNECTOR_ENDPOINTS.Delete },
  vector: { name: "Synthetic vector index", endpointRef: SIMULATED_CONNECTOR_ENDPOINTS.RetainOnce },
  search: { name: "Synthetic search index", endpointRef: SIMULATED_CONNECTOR_ENDPOINTS.Delete },
  cache: { name: "Synthetic response cache", endpointRef: SIMULATED_CONNECTOR_ENDPOINTS.Delete },
} as const;

export const DEMO_ARTIFACTS = [
  {
    key: "parsed", name: "Parsed text", kind: ArtifactKind.ParsedText, connector: "pipeline",
    parents: [], locator: "synthetic://employee-001/parsed",
  },
  {
    key: "chunk-a", name: "Chunk A", kind: ArtifactKind.Chunk, connector: "pipeline",
    parents: ["parsed"], locator: "synthetic://employee-001/chunks/a",
  },
  {
    key: "chunk-b", name: "Chunk B", kind: ArtifactKind.Chunk, connector: "pipeline",
    parents: ["parsed"], locator: "synthetic://employee-001/chunks/b",
  },
  {
    key: "chunk-c", name: "Chunk C", kind: ArtifactKind.Chunk, connector: "pipeline",
    parents: ["parsed"], locator: "synthetic://employee-001/chunks/c",
  },
  {
    key: "embedding-a", name: "Embedding A", kind: ArtifactKind.Embedding, connector: "vector",
    parents: ["chunk-a"], locator: "synthetic://employee-001/embeddings/a",
  },
  {
    key: "embedding-b", name: "Embedding B", kind: ArtifactKind.Embedding, connector: "vector",
    parents: ["chunk-b"], locator: "synthetic://employee-001/embeddings/b",
  },
  {
    key: "embedding-c", name: "Embedding C", kind: ArtifactKind.Embedding, connector: "vector",
    parents: ["chunk-c"], locator: "synthetic://employee-001/embeddings/c",
  },
  {
    key: "vector-entry", name: "Vector record", kind: ArtifactKind.IndexEntry, connector: "vector",
    parents: ["embedding-a", "embedding-b", "embedding-c"], locator: "synthetic://employee-001/vector/record",
  },
  {
    key: "search-entry", name: "Search entry", kind: ArtifactKind.IndexEntry, connector: "search",
    parents: ["parsed"], locator: "synthetic://employee-001/search/record",
  },
  {
    key: "cached-response", name: "Cached response", kind: ArtifactKind.CacheEntry, connector: "cache",
    parents: ["search-entry"], locator: "synthetic://employee-001/cache/record",
  },
] as const;
