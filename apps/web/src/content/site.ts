import { REPOSITORY_URL } from "../constants";

export { REPOSITORY_URL } from "../constants";

export const LINKS = {
  home: "/",
  repository: REPOSITORY_URL,
  docs: "/docs",
  quickstart: "/docs/quickstart",
  concepts: "/docs/concepts",
  dashboardDocs: "/docs/dashboard",
  cliDocs: "/docs/cli",
  lineageDocs: "/docs/lineage",
  deletionDocs: "/docs/deletion",
  verificationDocs: "/docs/verification",
  resurrectionDocs: "/docs/verification#resurrection-monitoring",
  receiptsDocs: "/docs/receipts",
  connectorsDocs: "/docs/connectors",
  securityDocs: "/docs/security",
  limitsDocs: "/docs/limits",
  availability: "/docs/availability",
  faq: "/docs/faq",
  howItWorks: "/#how-it-works",
  platform: "/#platform",
  tombstones: "/#tombstones",
  lineage: "/#lineage",
  deletion: "/#deletion",
  verification: "/#verification",
  receipts: "/#receipts",
  scenarios: "/#scenarios",
  products: "/product",
  dashboard: "/product/dashboard",
  cli: "/product/cli",
  lineagePage: "/product/lineage",
  deletionPage: "/product/deletion",
  verificationPage: "/product/verification",
  receiptsPage: "/product/receipts",
  solutions: "/solutions",
  privacy: "/solutions/privacy",
  security: "/solutions/security",
  aiPlatform: "/solutions/ai-platform",
} as const;

export type NavLink = { label: string; href: string; description?: string; icon?: string };
export type NavGroup = { label: string; items: NavLink[] };
export type NavEntry = { label: string; href?: string; groups?: NavGroup[]; icon: string };

export const ANNOUNCEMENT = {
  prefix: "CONCEPT PREVIEW",
  label: "Illustrative screens · No live workflows",
  href: LINKS.availability,
};

export const NAVIGATION: NavEntry[] = [
  {
    label: "Product",
    icon: "layers",
    groups: [
      {
        label: "Interfaces",
        items: [
          {
            label: "Dashboard",
            href: LINKS.dashboard,
            description: "Explore an illustrative dashboard concept",
            icon: "layout",
          },
          {
            label: "CLI",
            href: LINKS.cli,
            description: "Explore a proposed command-line interface",
            icon: "terminal",
          },
        ],
      },
      {
        label: "Core engine",
        items: [
          {
            label: "Lineage",
            href: LINKS.lineagePage,
            description: "Explore the proposed lineage model",
            icon: "git",
          },
          {
            label: "Deletion",
            href: LINKS.deletionPage,
            description: "Explore the proposed deletion workflow",
            icon: "trash",
          },
          {
            label: "Verification",
            href: LINKS.verificationPage,
            description: "Explore the proposed verification model",
            icon: "scan",
          },
          {
            label: "Receipts",
            href: LINKS.receiptsPage,
            description: "Explore the proposed evidence format",
            icon: "receipt",
          },
        ],
      },
    ],
  },
  {
    label: "Solutions",
    icon: "shield",
    groups: [
      {
        label: "Teams",
        items: [
          {
            label: "Privacy teams",
            href: LINKS.privacy,
            description: "Answer erasure requests with evidence",
            icon: "lock",
          },
          {
            label: "Security teams",
            href: LINKS.security,
            description: "Catch resurfaced data early",
            icon: "shield",
          },
          {
            label: "AI platform teams",
            href: LINKS.aiPlatform,
            description: "Keep RAG pipelines accountable",
            icon: "cpu",
          },
        ],
      },
    ],
  },
  {
    label: "Resources",
    icon: "book",
    groups: [
      {
        label: "Get started",
        items: [
          {
            label: "Introduction",
            href: LINKS.docs,
            description: "What Afterimage is and why",
            icon: "book",
          },
          {
            label: "Quickstart",
            href: LINKS.quickstart,
            description: "Illustrative walkthrough with synthetic data",
            icon: "sparkles",
          },
          {
            label: "Core concepts",
            href: LINKS.concepts,
            description: "Lineage, tombstones and receipts",
            icon: "layers",
          },
        ],
      },
      {
        label: "Reference",
        items: [
          {
            label: "CLI reference",
            href: LINKS.cliDocs,
            description: "Proposed commands and illustrative examples",
            icon: "terminal",
          },
          {
            label: "Connectors",
            href: LINKS.connectorsDocs,
            description: "Types and capabilities",
            icon: "plug",
          },
          {
            label: "Security",
            href: LINKS.securityDocs,
            description: "Isolation, minimisation, audit",
            icon: "shield",
          },
        ],
      },
    ],
  },
  { label: "Scenarios", icon: "users", href: LINKS.scenarios },
  { label: "Availability", icon: "map", href: LINKS.availability },
  { label: "GitHub", icon: "github", href: LINKS.repository },
];

export const HEADER_ACTIONS = {
  primary: { label: "Explore the concept", href: LINKS.howItWorks },
  secondary: { label: "Read the docs", href: LINKS.docs },
};

export const FOOTER_COLUMNS: NavGroup[] = [
  {
    label: "Product",
    items: [
      { label: "Dashboard", href: LINKS.dashboard },
      { label: "CLI", href: LINKS.cli },
      { label: "Lineage", href: LINKS.lineagePage },
      { label: "Deletion", href: LINKS.deletionPage },
      { label: "Verification", href: LINKS.verificationPage },
      { label: "Receipts", href: LINKS.receiptsPage },
    ],
  },
  {
    label: "Solutions",
    items: [
      { label: "Privacy teams", href: LINKS.privacy },
      { label: "Security teams", href: LINKS.security },
      { label: "AI platform teams", href: LINKS.aiPlatform },
      { label: "Scenarios", href: LINKS.scenarios },
      { label: "Scenario walkthrough", href: LINKS.quickstart },
    ],
  },
  {
    label: "Learn",
    items: [
      { label: "Introduction", href: LINKS.docs },
      { label: "Quickstart", href: LINKS.quickstart },
      { label: "Core concepts", href: LINKS.concepts },
      { label: "CLI reference", href: LINKS.cliDocs },
      { label: "Connectors", href: LINKS.connectorsDocs },
    ],
  },
  {
    label: "Trust",
    items: [
      { label: "Security", href: LINKS.securityDocs },
      { label: "Verification limits", href: LINKS.limitsDocs },
      { label: "Availability", href: LINKS.availability },
      { label: "FAQ", href: LINKS.faq },
      { label: "GitHub", href: LINKS.repository },
    ],
  },
];

export const isExternal = (href: string) => href.startsWith("http");
