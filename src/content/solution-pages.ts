import type { Feature } from "./product-pages";

export type SolutionPage = {
  slug: string;
  name: string;
  icon: string;
  title: string;
  subtitle: string;
  pains: string[];
  outcomes: Feature[];
  products: string[];
  scenario: string;
};

export const SOLUTION_PAGES: SolutionPage[] = [
  {
    slug: "privacy",
    name: "Privacy teams",
    icon: "lock",
    title: "Answer erasure requests with evidence",
    subtitle:
      "Turn “we deleted it” into a scoped receipt that names every system checked and every limit that remains.",
    pains: [
      "Deleting the source file leaves embeddings and caches behind",
      "Auditors ask what was checked, not what was intended",
      "Legal holds and retention rules complicate every request",
    ],
    outcomes: [
      {
        icon: "git",
        title: "Full scope up front",
        body: "See every derived copy before you confirm a request.",
      },
      {
        icon: "shield",
        title: "Holds respected",
        body: "Blocked scope is recorded, never silently skipped.",
      },
      {
        icon: "receipt",
        title: "Shareable receipts",
        body: "Hand over evidence with explicit limitations.",
      },
      {
        icon: "history",
        title: "Ongoing assurance",
        body: "Tombstones keep watching after the request closes.",
      },
    ],
    products: ["lineage", "deletion", "receipts", "dashboard"],
    scenario: "Larkspur HR traces an employee record through seven systems.",
  },
  {
    slug: "security",
    name: "Security teams",
    icon: "shield",
    title: "Catch deleted data before it resurfaces",
    subtitle:
      "Treat resurrection as a security event: detect re-ingestion, restore and sync paths that bring deleted information back.",
    pains: [
      "Backups and nightly syncs quietly restore removed records",
      "Cross-tenant mistakes can expose or delete the wrong data",
      "Logs and caches leak content long after deletion",
    ],
    outcomes: [
      {
        icon: "fingerprint",
        title: "Durable tombstones",
        body: "Every new ingestion is compared against active tombstones.",
      },
      {
        icon: "alert",
        title: "Resurrection events",
        body: "Matches create auditable events with source, path and time.",
      },
      {
        icon: "lock",
        title: "Tenant isolation",
        body: "Trusted server-side context scopes every read and mutation.",
      },
      {
        icon: "scroll",
        title: "Audit trail",
        body: "Destructive actions are recorded without sensitive payloads.",
      },
    ],
    products: ["verification", "deletion", "lineage", "cli"],
    scenario: "Juniper Sales catches a CRM note re-ingested by a nightly sync.",
  },
  {
    slug: "ai-platform",
    name: "AI platform teams",
    icon: "cpu",
    title: "Keep RAG pipelines accountable",
    subtitle:
      "Build deletion into the pipelines that parse, chunk, embed and cache your organisation’s knowledge.",
    pains: [
      "Every pipeline stage creates new copies of source data",
      "Vector stores and caches have different deletion semantics",
      "Teams need automation, not tickets",
    ],
    outcomes: [
      {
        icon: "terminal",
        title: "CLI and CI",
        body: "Request deletion and run checks from the tools you already use.",
      },
      {
        icon: "plug",
        title: "Connector interfaces",
        body: "Providers sit behind adapters with explicit capabilities.",
      },
      {
        icon: "refresh",
        title: "Idempotent jobs",
        body: "Retries and duplicate deliveries are safe by design.",
      },
      {
        icon: "scan",
        title: "Retrieval checks",
        body: "Probe the paths your assistant actually queries.",
      },
    ],
    products: ["cli", "lineage", "verification", "dashboard"],
    scenario: "Halcyon Ops clears onboarding docs from chat memory and caches.",
  },
];

export const solutionHref = (slug: string) => `/solutions/${slug}`;
