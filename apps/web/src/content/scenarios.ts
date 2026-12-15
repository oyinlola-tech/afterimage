export type Scenario = { id: string; name: string; title: string; tone: string; systems: string[] };

export const SCENARIO_LIST: Scenario[] = [
  {
    id: "hr",
    name: "Larkspur HR",
    title: "Tracing an employee record through a RAG assistant",
    tone: "#f25533",
    systems: ["S3", "Vectors", "Cache"],
  },
  {
    id: "support",
    name: "Bellwether Care",
    title: "Removing a support transcript from search and summaries",
    tone: "#2e4dff",
    systems: ["Tickets", "Search", "Summaries"],
  },
  {
    id: "legal",
    name: "Quarry Legal",
    title: "Deleting a contract while a legal hold blocks one copy",
    tone: "#1fa382",
    systems: ["Docs", "Hold", "Vectors"],
  },
  {
    id: "sales",
    name: "Juniper Sales",
    title: "Catching a CRM note re-ingested by a nightly sync",
    tone: "#7e22ce",
    systems: ["CRM", "Sync", "Index"],
  },
  {
    id: "onboarding",
    name: "Halcyon Ops",
    title: "Clearing onboarding docs from chat memory and caches",
    tone: "#be185d",
    systems: ["Wiki", "Memory", "Cache"],
  },
  {
    id: "research",
    name: "Kestrel Labs",
    title: "Proving a dataset left the evaluation pipeline",
    tone: "#a8280b",
    systems: ["Datasets", "Evals", "Backups"],
  },
];
