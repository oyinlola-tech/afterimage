import { LINKS } from "./site";

export type MockRow = {
  label: string;
  meta?: string;
  tone: "ok" | "warn" | "err" | "muted" | "accent";
};
export type ProductTab = { label: string; icon: string; heading: string; rows: MockRow[] };
export type Product = {
  id: string;
  icon: string;
  name: string;
  title: string;
  body: string;
  link: { label: string; href: string };
  principle: { quote: string; author: string; role: string; href: string };
  tabs: ProductTab[];
};

const principle = (quote: string, author: string, href: string) => ({
  quote,
  author,
  role: "Afterimage design principle",
  href,
});

export const PRODUCTS: Product[] = [
  {
    id: "lineage",
    icon: "git",
    name: "Lineage",
    title: "A proposed view of where a document may travel",
    body: "This illustrative lineage view shows how known chunks, embeddings, indexes, caches and summaries could connect to a source, with discovery time and provenance.",
    link: { label: "Discover Lineage", href: LINKS.lineagePage },
    principle: principle(
      "The graph is illustrative until connectors observe it. Discovery provenance is shown, not assumed.",
      "Lineage",
      LINKS.lineageDocs,
    ),
    tabs: [
      {
        label: "Discover",
        icon: "scan",
        heading: "Discovering EMP-001",
        rows: [
          { label: "Source object found", meta: "object-store", tone: "ok" },
          { label: "Parsed text linked", meta: "parser", tone: "ok" },
          { label: "24 chunks linked", meta: "chunker", tone: "ok" },
          { label: "Scanning vector index", meta: "running", tone: "accent" },
        ],
      },
      {
        label: "Graph",
        icon: "git",
        heading: "7 artifacts · 4 systems",
        rows: [
          { label: "Source → Parsed text", meta: "observed", tone: "ok" },
          { label: "Chunks → Embeddings", meta: "observed", tone: "ok" },
          { label: "Summary → Cached answer", meta: "inferred", tone: "warn" },
        ],
      },
      {
        label: "Gaps",
        icon: "alert",
        heading: "Coverage gaps",
        rows: [
          { label: "Backup copies", meta: "not connected", tone: "err" },
          { label: "Chat memory", meta: "unsupported", tone: "warn" },
        ],
      },
    ],
  },
  {
    id: "deletion",
    icon: "trash",
    name: "Deletion",
    title: "A proposed deletion workflow with explicit scope",
    body: "The concept previews scope, holds, a tombstone and provider attempts with bounded retries. No deletion action is connected to a live system.",
    link: { label: "Discover Deletion", href: LINKS.deletionPage },
    principle: principle(
      "Accepted means recorded, not completed. Every attempt and retry stays visible.",
      "Deletion",
      LINKS.deletionDocs,
    ),
    tabs: [
      {
        label: "Request",
        icon: "terminal",
        heading: "afterimage delete --source employee-001",
        rows: [
          { label: "Scope: 7 artifacts", meta: "preview", tone: "muted" },
          { label: "Legal hold check", meta: "clear", tone: "ok" },
          { label: "Tombstone tmb_8f2c", meta: "recorded", tone: "ok" },
        ],
      },
      {
        label: "Attempts",
        icon: "refresh",
        heading: "afterimage status DEL-0142",
        rows: [
          { label: "object-store delete", meta: "succeeded", tone: "ok" },
          { label: "vector-index delete", meta: "succeeded", tone: "ok" },
          { label: "search-index delete", meta: "retry 2/5", tone: "warn" },
          { label: "answer-cache invalidate", meta: "failed", tone: "err" },
        ],
      },
      {
        label: "Holds",
        icon: "lock",
        heading: "afterimage delete --source employee-001 --dry-run",
        rows: [
          { label: "Retention policy", meta: "allows", tone: "ok" },
          { label: "Legal hold", meta: "none", tone: "ok" },
        ],
      },
    ],
  },
  {
    id: "verification",
    icon: "scan",
    name: "Verification",
    title: "A proposed design for checking named retrieval paths",
    body: "The concept uses identity queries and semantic probes; deterministic rules would classify observations, while inconclusive results stay inconclusive.",
    link: { label: "Discover Verification", href: LINKS.verificationPage },
    principle: principle(
      "“No match” means no match in that check at that time. It never implies physical erasure.",
      "Verification",
      LINKS.verificationDocs,
    ),
    tabs: [
      {
        label: "Checks",
        icon: "scan",
        heading: "Verification run VR-311",
        rows: [
          { label: "Vector identity query", meta: "no match", tone: "ok" },
          { label: "Semantic probe", meta: "no match", tone: "ok" },
          { label: "Answer cache scan", meta: "3 matches", tone: "err" },
        ],
      },
      {
        label: "Resurrection",
        icon: "history",
        heading: "Resurrection watch",
        rows: [
          { label: "Nightly sync 02:00", meta: "match blocked", tone: "warn" },
          { label: "Backup restore drill", meta: "no match", tone: "ok" },
        ],
      },
      {
        label: "Coverage",
        icon: "alert",
        heading: "Known limits",
        rows: [
          { label: "Backups not connected", meta: "excluded", tone: "err" },
          { label: "Physical erasure", meta: "not assessed", tone: "muted" },
        ],
      },
    ],
  },
  {
    id: "receipts",
    icon: "receipt",
    name: "Receipts",
    title: "A proposed receipt format for recording checks",
    body: "The concept records scope, systems, methods, timestamps, exceptions and limitations. Receipts are sample screens, not generated evidence.",
    link: { label: "Discover Receipts", href: LINKS.receiptsPage },
    principle: principle(
      "A signature proves the bytes weren’t changed. It does not prove omitted systems were checked.",
      "Receipts",
      LINKS.limitsDocs,
    ),
    tabs: [
      {
        label: "Summary",
        icon: "receipt",
        heading: "Receipt DEL-0142",
        rows: [
          { label: "Systems checked", meta: "4", tone: "muted" },
          { label: "Checks clear", meta: "5 of 7", tone: "ok" },
          { label: "Unresolved", meta: "2", tone: "err" },
        ],
      },
      {
        label: "Limits",
        icon: "alert",
        heading: "Stated limitations",
        rows: [
          { label: "Backups excluded", meta: "not connected", tone: "warn" },
          { label: "Physical erasure", meta: "not claimed", tone: "muted" },
        ],
      },
      {
        label: "Export",
        icon: "download",
        heading: "afterimage receipt DEL-0142",
        rows: [
          { label: "receipt-DEL-0142.json", meta: "canonical v1", tone: "ok" },
          { label: "Signature", meta: "not yet signed", tone: "muted" },
        ],
      },
    ],
  },
];
