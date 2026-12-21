import { LINKS } from "./site";

export type PlatformItem = { label: string; icon: string; href: string; angle: number };

export const INTERFACES: PlatformItem[] = [
  { label: "CI checks", icon: "workflow", href: LINKS.cliDocs, angle: 148 },
  { label: "CLI", icon: "terminal", href: LINKS.cli, angle: 118 },
  { label: "Dashboard", icon: "layout", href: LINKS.dashboard, angle: 90 },
  { label: "API", icon: "server", href: LINKS.concepts, angle: 62 },
  { label: "Webhooks", icon: "webhook", href: LINKS.availability, angle: 32 },
];

export const CORE: PlatformItem[] = [
  { label: "Lineage", icon: "git", href: LINKS.lineagePage, angle: 158 },
  { label: "Deletion", icon: "trash", href: LINKS.deletionPage, angle: 112 },
  { label: "Verification", icon: "scan", href: LINKS.verificationPage, angle: 68 },
  { label: "Receipts", icon: "receipt", href: LINKS.receiptsPage, angle: 22 },
];

export const OPERATIONS: PlatformItem[] = [
  { label: "Connectors", icon: "plug", href: LINKS.connectorsDocs, angle: 150 },
  { label: "Policies", icon: "shield", href: LINKS.securityDocs, angle: 128 },
  { label: "Audit", icon: "scroll", href: LINKS.securityDocs, angle: 52 },
  { label: "Workers", icon: "refresh", href: LINKS.deletionDocs, angle: 30 },
];

export const REGISTRY_CHIPS = [
  ["Chunks", "Embeddings", "Indexes", "Caches", "Summaries", "Memory", "Backups"],
  ["Restores", "Syncs", "Exports", "Snapshots", "Replicas", "Eval sets", "Prompts"],
];
