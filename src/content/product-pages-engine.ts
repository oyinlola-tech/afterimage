import { docs, type ProductPage } from "./product-page-types";

export const ENGINE_PAGES: ProductPage[] = [
  {
    slug: "lineage",
    name: "Lineage",
    icon: "git",
    kind: "Core engine",
    title: "A proposed model for tracing document copies",
    subtitle:
      "The proposed lineage model links sources to parsed text, chunks, embeddings, index entries, caches and summaries when evidence is available.",
    visual: "card",
    features: [
      {
        icon: "scan",
        title: "Observed, not assumed",
        body: "Edges come from connector observations, each with discovery time and provenance.",
      },
      {
        icon: "network",
        title: "Cycle-safe traversal",
        body: "A deterministic engine walks descendants once, even when relationships loop.",
      },
      {
        icon: "alert",
        title: "Gaps stay visible",
        body: "Unconnected backups or unsupported systems are listed as coverage gaps.",
      },
      {
        icon: "lock",
        title: "Tenant scoped",
        body: "Every lineage read is authorised against the caller’s trusted tenant context.",
      },
    ],
    steps: [
      "Connector discovers a source",
      "Pipelines report derived artifacts",
      "Engine builds the descendant scope",
      "Gaps are recorded alongside the graph",
    ],
    docs: [docs.lineage, docs.connectors, docs.concepts],
  },
  {
    slug: "deletion",
    name: "Deletion",
    icon: "trash",
    kind: "Core engine",
    title: "A proposed workflow for coordinating deletion",
    subtitle:
      "The design validates scope, checks holds and records a tombstone before provider actions. These workflows and workers are not implemented.",
    visual: "card",
    features: [
      {
        icon: "shield",
        title: "Policy first",
        body: "Retention and legal holds are checked and recorded before anything is dispatched.",
      },
      {
        icon: "fingerprint",
        title: "Durable tombstone",
        body: "The tombstone is written in the same transaction as the request and audit entry.",
      },
      {
        icon: "refresh",
        title: "Idempotent workers",
        body: "Bounded retries and stable IDs make duplicate deliveries safe.",
      },
      {
        icon: "alert",
        title: "Partial failure is explicit",
        body: "Successful attempts are preserved; failed and unsupported systems stay visible.",
      },
    ],
    steps: [
      "Authenticate and validate scope",
      "Check retention and legal hold",
      "Record request, tombstone and audit",
      "Dispatch idempotent provider work",
    ],
    docs: [docs.deletion, docs.concepts, docs.limits],
  },
  {
    slug: "verification",
    name: "Verification",
    icon: "scan",
    kind: "Core engine",
    title: "A proposed design for checking retrieval",
    subtitle:
      "The proposed checks use identity queries and semantic probes against named paths, with a future design for resurrection monitoring.",
    visual: "card",
    features: [
      {
        icon: "scan",
        title: "Named retrieval checks",
        body: "Every result records what was queried, where, when and how it was classified.",
      },
      {
        icon: "cpu",
        title: "Deterministic verdicts",
        body: "Application logic classifies observations; a model never declares success.",
      },
      {
        icon: "history",
        title: "Resurrection watch",
        body: "Syncs and restores are compared against active tombstones.",
      },
      {
        icon: "alert",
        title: "Honest limits",
        body: "“No match” is bounded to a path and time. Inconclusive stays inconclusive.",
      },
    ],
    steps: [
      "Select retrieval paths in scope",
      "Run identity and semantic probes",
      "Classify each observation",
      "Monitor later ingestion against tombstones",
    ],
    docs: [docs.verification, docs.limits, docs.concepts],
  },
  {
    slug: "receipts",
    name: "Receipts",
    icon: "receipt",
    kind: "Core engine",
    title: "A proposed receipt format with bounded claims",
    subtitle:
      "The planned format summarizes scope, systems, methods, timestamps, exceptions and limitations. The current screens show sample data only.",
    visual: "card",
    features: [
      {
        icon: "scroll",
        title: "Canonical payload",
        body: "Stable ordering and versioning make receipts reproducible and comparable.",
      },
      {
        icon: "check",
        title: "Observed work only",
        body: "Receipts reference evidence records and never list unchecked systems as done.",
      },
      {
        icon: "alert",
        title: "Stated limitations",
        body: "Excluded systems, holds and physical-erasure scope are written down.",
      },
      {
        icon: "shield-check",
        title: "Signing when ready",
        body: "Signatures prove integrity of the bytes, not completeness of the work.",
      },
    ],
    steps: [
      "Collect attempts and observations",
      "Build a canonical payload",
      "State scope and limitations",
      "Export or sign the receipt",
    ],
    docs: [docs.receipts, docs.limits, docs.concepts],
  },
];
