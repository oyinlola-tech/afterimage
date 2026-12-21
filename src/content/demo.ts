export const DEMO_LABEL = "Illustrative preview";
export const REQUEST_ID = "DEL-0142";
export const SOURCE_ID = "EMP-001";

export type LineageNode = {
  id: string;
  label: string;
  kind: string;
  x: number;
  y: number;
  state: "gone" | "pending" | "lingering";
};

export const LINEAGE_NODES: LineageNode[] = [
  { id: "source", label: "employee-001.pdf", kind: "Source", x: 50, y: 14, state: "gone" },
  { id: "parsed", label: "Parsed text", kind: "Parser", x: 50, y: 34, state: "gone" },
  { id: "chunks", label: "24 chunks", kind: "Chunker", x: 26, y: 54, state: "gone" },
  { id: "summary", label: "Summary", kind: "LLM", x: 74, y: 54, state: "pending" },
  { id: "vectors", label: "24 embeddings", kind: "Vector index", x: 18, y: 76, state: "gone" },
  { id: "search", label: "Search entries", kind: "Search index", x: 44, y: 76, state: "pending" },
  { id: "cache", label: "3 cached answers", kind: "Cache", x: 74, y: 76, state: "lingering" },
];

export const LINEAGE_EDGES: [string, string][] = [
  ["source", "parsed"],
  ["parsed", "chunks"],
  ["parsed", "summary"],
  ["chunks", "vectors"],
  ["chunks", "search"],
  ["summary", "cache"],
];

export const CLI_SESSION = [
  { kind: "prompt", text: "afterimage delete --source employee-001" },
  { kind: "muted", text: "Resolving lineage for EMP-001 …" },
  { kind: "text", text: "Found 7 artifacts across 4 systems." },
  { kind: "ok", text: "Tombstone recorded  tmb_8f2c" },
  { kind: "ok", text: "Request accepted    DEL-0142" },
  { kind: "prompt", text: "afterimage verify --request DEL-0142" },
  { kind: "ok", text: "vector-index     no match   14:06:12" },
  { kind: "ok", text: "object-store     no match   14:06:13" },
  { kind: "warn", text: "search-index     pending    retry 2/5" },
  { kind: "err", text: "answer-cache     match      3 entries" },
  { kind: "muted", text: "Status: partially verified. Receipt lists limits." },
  { kind: "prompt", text: "afterimage receipt DEL-0142" },
];

export const VERIFICATION_FEED = [
  { system: "Object store", check: "Source object lookup", result: "No match", tone: "ok" },
  { system: "Vector index", check: "Identity query", result: "No match", tone: "ok" },
  { system: "Vector index", check: "Semantic probe", result: "No match", tone: "ok" },
  { system: "Search index", check: "Keyword probe", result: "Retrying", tone: "warn" },
  { system: "Answer cache", check: "Key scan", result: "3 matches", tone: "err" },
];

export const PHONE_VIEW = {
  greeting: "Afternoon Ada,",
  prompt: "what should we check?",
  chips: ["Show lineage", "Request status", "Open receipt", "Resurrections"],
};

export const PROBLEM_CARDS = [
  { icon: "file", meta: "now", text: "“Delete my HR file, please”", x: 33, y: 8 },
  { icon: "database", meta: "VEC-2505", text: "Embedding still in vector index", x: 0, y: 52 },
  { icon: "refresh", meta: "SYNC-2552", text: "Nightly sync re-ingested EMP-001", x: 70, y: 30 },
  { icon: "message", meta: "CACHE-2552", text: "Cached answer cites the record", x: 49, y: 70 },
];

export const SOLUTION_CARDS = [
  { text: "Lineage mapped — 7 artifacts", actor: "afterimage", tone: "accent" },
  { text: "Tombstone tmb_8f2c active", actor: "Ada", tone: "amber" },
  { text: "Retrieval check clear — vector", actor: "afterimage", tone: "accent" },
  { text: "Receipt DEL-0142 issued", actor: "Kofi", tone: "blue" },
];
