export type DocEntry = {
  slug: string;
  file: string;
  title: string;
  summary: string;
  group: string;
};

export const DOC_GROUPS = ["Get started", "Guides", "Developers", "Trust"] as const;

const file = (name: string) => `apps/web/src/content/docs/${name}.md`;

export const DOCS: DocEntry[] = [
  {
    slug: "",
    file: file("introduction"),
    title: "Introduction",
    summary: "What Afterimage is and why deleting the source is not enough.",
    group: "Get started",
  },
  {
    slug: "quickstart",
    file: file("quickstart"),
    title: "Quickstart",
    summary: "Take one synthetic document from ingestion to a receipt.",
    group: "Get started",
  },
  {
    slug: "concepts",
    file: file("concepts"),
    title: "Core concepts",
    summary: "Projects, sources, lineage, tombstones, checks and receipts.",
    group: "Get started",
  },
  {
    slug: "dashboard",
    file: file("dashboard"),
    title: "Dashboard",
    summary: "Explore lineage, request deletion and inspect evidence.",
    group: "Guides",
  },
  {
    slug: "lineage",
    file: file("lineage"),
    title: "Lineage",
    summary: "How Afterimage maps every derived copy, and its gaps.",
    group: "Guides",
  },
  {
    slug: "deletion",
    file: file("deletion"),
    title: "Deletion requests",
    summary: "Scope, holds, tombstones, states and retries.",
    group: "Guides",
  },
  {
    slug: "verification",
    file: file("verification"),
    title: "Verification",
    summary: "Retrieval checks and resurrection monitoring.",
    group: "Guides",
  },
  {
    slug: "resurrection",
    file: file("resurrection"),
    title: "Resurrection checks",
    summary: "Exact fingerprint matching against persisted tombstones.",
    group: "Guides",
  },
  {
    slug: "receipts",
    file: file("receipts"),
    title: "Receipts",
    summary: "What a receipt contains and how to share it.",
    group: "Guides",
  },
  {
    slug: "cli",
    file: file("cli"),
    title: "CLI reference",
    summary: "Commands, flags and exit codes for automation.",
    group: "Developers",
  },
  {
    slug: "connectors",
    file: file("connectors"),
    title: "Connectors",
    summary: "Connector types and declared capabilities.",
    group: "Developers",
  },
  {
    slug: "security",
    file: file("security"),
    title: "Security and privacy",
    summary: "Tenant isolation, minimisation, logging and audit.",
    group: "Trust",
  },
  {
    slug: "limits",
    file: file("limits"),
    title: "Verification limits",
    summary: "What a clear check does and does not prove.",
    group: "Trust",
  },
  {
    slug: "availability",
    file: file("availability"),
    title: "Availability",
    summary: "What the preview covers today and what is next.",
    group: "Trust",
  },
  {
    slug: "faq",
    file: file("faq"),
    title: "FAQ",
    summary: "Common questions about Afterimage.",
    group: "Trust",
  },
];

export const docHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");
