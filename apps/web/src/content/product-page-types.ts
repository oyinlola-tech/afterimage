import { LINKS } from "./site";

export type Feature = { icon: string; title: string; body: string };
export type ProductPage = {
  slug: string;
  name: string;
  icon: string;
  kind: "Interface" | "Core engine";
  title: string;
  subtitle: string;
  visual: "dashboard" | "terminal" | "card";
  features: Feature[];
  steps: string[];
  docs: { label: string; href: string }[];
};

export const docs = {
  quickstart: { label: "Quickstart", href: LINKS.quickstart },
  concepts: { label: "Core concepts", href: LINKS.concepts },
  dashboard: { label: "Dashboard guide", href: LINKS.dashboardDocs },
  cli: { label: "CLI reference", href: LINKS.cliDocs },
  lineage: { label: "Lineage guide", href: LINKS.lineageDocs },
  deletion: { label: "Deletion requests", href: LINKS.deletionDocs },
  verification: { label: "Verification guide", href: LINKS.verificationDocs },
  receipts: { label: "Receipts guide", href: LINKS.receiptsDocs },
  limits: { label: "Verification limits", href: LINKS.limitsDocs },
  connectors: { label: "Connectors", href: LINKS.connectorsDocs },
};
