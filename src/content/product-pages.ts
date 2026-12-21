import { docs, type ProductPage } from "./product-page-types";
import { ENGINE_PAGES } from "./product-pages-engine";

export type { Feature, ProductPage } from "./product-page-types";

const INTERFACE_PAGES: ProductPage[] = [
  {
    slug: "dashboard",
    name: "Dashboard",
    icon: "layout",
    kind: "Interface",
    title: "A dashboard concept for tracing known copies",
    subtitle:
      "This illustrative dashboard explores how teams could review sources, lineage, requests, verification runs, resurrections and receipts. It does not connect to a live service.",
    visual: "dashboard",
    features: [
      {
        icon: "database",
        title: "Sources and connectors",
        body: "Inventory each source with its provider, version, sync time and connection health.",
      },
      {
        icon: "git",
        title: "Interactive lineage",
        body: "Expand a source into chunks, embeddings, indexes and caches with an accessible list alternative.",
      },
      {
        icon: "trash",
        title: "Request tracking",
        body: "Follow queued, running, retrying and failed attempts per system without optimistic green ticks.",
      },
      {
        icon: "receipt",
        title: "Evidence on demand",
        body: "Open and download scoped receipts that state exactly what was checked and what was not.",
      },
    ],
    steps: [
      "Pick a workspace and project",
      "Inspect a source and its lineage",
      "Request deletion with an explicit scope",
      "Review verification and the receipt",
    ],
    docs: [docs.dashboard, docs.quickstart, docs.concepts],
  },
  {
    slug: "cli",
    name: "CLI",
    icon: "terminal",
    kind: "Interface",
    title: "A CLI concept for a developer workflow",
    subtitle:
      "The proposed CLI would connect applications, register sources, request deletion, run checks and fetch receipts. No command-line tool or API is currently implemented.",
    visual: "terminal",
    features: [
      {
        icon: "plug",
        title: "afterimage init & connect",
        body: "Create a project and register connectors for storage, vector stores and pipelines.",
      },
      {
        icon: "database",
        title: "afterimage sources list",
        body: "See registered sources and their discovered artifacts without exposing contents.",
      },
      {
        icon: "trash",
        title: "afterimage delete",
        body: "Submit an idempotent, scoped deletion request and receive a stable request ID.",
      },
      {
        icon: "scan",
        title: "afterimage verify & receipt",
        body: "Run verification on demand and export the canonical receipt for your records.",
      },
    ],
    steps: [
      "afterimage init",
      "afterimage connect",
      "afterimage delete --source employee-001",
      "afterimage verify --request DEL-0142",
    ],
    docs: [docs.cli, docs.quickstart, docs.connectors],
  },
];

export const PRODUCT_PAGES: ProductPage[] = [...INTERFACE_PAGES, ...ENGINE_PAGES];

export const productHref = (slug: string) => `/product/${slug}`;
