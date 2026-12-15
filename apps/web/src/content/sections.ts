import { LINKS } from "./site";

export const HERO = {
  title: ["Deletion isn’t done", "until it stays gone"],
  subtitle:
    "A data lifecycle security product in development, designed to trace information through AI systems, coordinate deletion, and check whether it resurfaces.",
  primary: { label: "See how it works", href: LINKS.howItWorks },
  secondary: { label: "Read the docs", href: LINKS.docs },
};

export const COPY_LOCATIONS = [
  "Source files",
  "Parsed text",
  "Chunks",
  "Embeddings",
  "Vector indexes",
  "Search indexes",
  "Cached answers",
  "Summaries",
  "Chat memory",
  "Backups",
  "Restores",
  "Re-syncs",
  "Eval sets",
  "Prompt logs",
  "Fine-tune data",
  "Exports",
  "Replicas",
  "Snapshots",
];

export const FEATURED = {
  badge: "Synthetic scenario",
  partner: "Larkspur HR",
  title: "An illustrative trace of one HR record through a RAG system",
  body: "This synthetic scenario shows how a team could follow a deletion request across known copies and record the checks it ran.",
  quote: "Deletion isn’t done until it stays gone.",
  author: "Afterimage",
  role: "Product principle",
  link: { label: "Follow the quickstart", href: LINKS.quickstart },
  action: "Open sample receipt",
  duration: "5 sample checks",
};

export const PROBLEM = {
  title: "Deleted data doesn’t stay deleted",
  body: "Removing the original file leaves its chunks, embeddings, indexes and cached answers behind. A nightly sync or a backup restore can quietly bring it all back.",
};

export const SOLUTION = {
  title: "Lineage, tombstones and checks, working in lockstep",
  body: "The product is designed to map known copies, retain deletion tombstones, and check named retrieval paths. Each result stays bounded to what was checked and when.",
};

export const PLATFORM = {
  title: ["A platform concept for", "accountable AI data deletion"],
  interfacesLabel: "Interface concepts",
  coreLabel: "Planned capabilities",
  operationalLabel: "Proposed backend",
  operationalBody: "Connectors, policy, audit and workers",
  registry: "Tombstone design",
};

export const TOMBSTONES = {
  title: "Tombstones anchor the design",
  body: "The proposed registry keeps a minimal deletion reference beyond individual jobs, so later ingestions and restores can be compared against it.",
  link: { label: "Learn how tombstones work", href: LINKS.resurrectionDocs },
  cards: [
    { icon: "fingerprint", text: "Designed to retain deletion references without document contents" },
    { icon: "scan", text: "Plan to compare later ingestion and restores against tombstones" },
    { icon: "shield", text: "Keep a tombstone visible when a matching record returns" },
    { icon: "history", text: "Record a resurrection with its source, path and time" },
  ],
};

export const PRODUCTS_HEADER = {
  title: "Delete with evidence, not hope",
  body: "An evolving product concept for lineage, deletion, verification and evidence, illustrated with synthetic records.",
};

export const SCENARIOS = {
  title: ["Designed for teams who can’t", "afford a resurfacing"],
  link: { label: "Read the core concepts", href: LINKS.concepts },
  badges: ["Synthetic examples", "Tenant isolation planned", "Scoped evidence", "Content minimisation"],
};

export const FINAL_CTA = {
  title: ["Deletion should last.", "Evidence should be clear."],
  body: ["Explore the product concept.", "Follow one synthetic record through the illustrated workflow."],
  primary: { label: "Explore the concept", href: LINKS.howItWorks },
  secondary: { label: "Read the docs", href: LINKS.docs },
};

export const FOOTER = {
  copyright: "© 2026 Afterimage.",
  note: "Synthetic demo data only.",
};
