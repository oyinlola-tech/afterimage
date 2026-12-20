import { sql } from "drizzle-orm";
import {
  check, foreignKey, index, integer, jsonb, numeric, pgTable, text, timestamp, unique, uuid,
} from "drizzle-orm/pg-core";
import { DeletionJobStatus } from "@afterimage/contracts";
import { artifacts, connectors, projects, sources, users } from "./core.schema";

const id = () => uuid("id").primaryKey().defaultRandom();
const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const tenantId = () => uuid("organization_id").notNull();

export const deletionRequests = pgTable("deletion_requests", {
  id: id(), organizationId: tenantId(), projectId: uuid("project_id").notNull(), sourceId: uuid("source_id").notNull(),
  requestedBy: uuid("requested_by").notNull().references(() => users.id), idempotencyKey: text("idempotency_key").notNull(),
  reason: text("reason").notNull(), status: text("status").notNull(), scope: jsonb("scope").notNull(),
  requestedAt: timestamp("requested_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
}, (table) => [
  unique().on(table.organizationId, table.id), unique().on(table.organizationId, table.idempotencyKey),
  index().on(table.organizationId, table.status, table.requestedAt),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
]);
export const tombstones = pgTable("tombstones", {
  id: id(), organizationId: tenantId(), projectId: uuid("project_id").notNull(), sourceId: uuid("source_id").notNull(),
  deletionRequestId: uuid("deletion_request_id").notNull(), fingerprintDigest: text("fingerprint_digest").notNull(), createdAt: created(),
}, (table) => [
  unique().on(table.organizationId, table.id), unique().on(table.organizationId, table.sourceId),
  index().on(table.organizationId, table.fingerprintDigest),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
  foreignKey({ columns: [table.organizationId, table.deletionRequestId], foreignColumns: [deletionRequests.organizationId, deletionRequests.id] }),
]);
export const deletionAttempts = pgTable("deletion_attempts", {
  id: id(), organizationId: tenantId(), deletionRequestId: uuid("deletion_request_id").notNull(),
  executionKey: text("execution_key").notNull(), scopeKey: text("scope_key").notNull(),
  connectorId: uuid("connector_id").notNull(), artifactId: uuid("artifact_id"), attemptNumber: integer("attempt_number").notNull(),
  operation: text("operation").notNull(), result: text("result").notNull(), errorClass: text("error_class"),
  retryState: text("retry_state").notNull(), startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
}, (table) => [
  unique().on(table.organizationId, table.id),
  unique().on(table.organizationId, table.deletionRequestId, table.executionKey, table.scopeKey),
  index().on(table.organizationId, table.deletionRequestId, table.attemptNumber),
  foreignKey({ columns: [table.organizationId, table.deletionRequestId], foreignColumns: [deletionRequests.organizationId, deletionRequests.id] }),
  foreignKey({ columns: [table.organizationId, table.connectorId], foreignColumns: [connectors.organizationId, connectors.id] }),
  foreignKey({ columns: [table.organizationId, table.artifactId], foreignColumns: [artifacts.organizationId, artifacts.id] }),
]);
export const deletionJobs = pgTable("deletion_jobs", {
  id: id(), organizationId: tenantId(), deletionRequestId: uuid("deletion_request_id").notNull(),
  attemptId: uuid("attempt_id").notNull(), executionKey: text("execution_key").notNull(),
  attemptNumber: integer("attempt_number").notNull(), claimCount: integer("claim_count").notNull().default(0),
  connectorId: uuid("connector_id").notNull(),
  artifact: jsonb("artifact").notNull(), status: text("status").notNull().default(DeletionJobStatus.Pending),
  createdAt: created(), startedAt: timestamp("started_at", { withTimezone: true }),
  completedAt: timestamp("completed_at", { withTimezone: true }),
}, (table) => [
  unique().on(table.organizationId, table.id), unique().on(table.organizationId, table.attemptId),
  index().on(table.organizationId, table.status, table.createdAt),
  foreignKey({ columns: [table.organizationId, table.deletionRequestId], foreignColumns: [deletionRequests.organizationId, deletionRequests.id] }),
  foreignKey({ columns: [table.organizationId, table.attemptId], foreignColumns: [deletionAttempts.organizationId, deletionAttempts.id] }),
  foreignKey({ columns: [table.organizationId, table.connectorId], foreignColumns: [connectors.organizationId, connectors.id] }),
]);
export const verificationRuns = pgTable("verification_runs", {
  id: id(), organizationId: tenantId(), projectId: uuid("project_id").notNull(), sourceId: uuid("source_id").notNull(),
  deletionRequestId: uuid("deletion_request_id").notNull(),
  status: text("status").notNull(), startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).notNull(),
}, (table) => [
  unique().on(table.organizationId, table.id), index().on(table.organizationId, table.deletionRequestId, table.startedAt),
  index("verification_project_started_idx").on(
    table.organizationId,
    table.projectId,
    table.startedAt.desc(),
    table.id.desc(),
  ),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
  foreignKey({ columns: [table.organizationId, table.deletionRequestId], foreignColumns: [deletionRequests.organizationId, deletionRequests.id] }),
]);
export const verificationProbes = pgTable("verification_probes", {
  id: id(), organizationId: tenantId(), verificationRunId: uuid("verification_run_id").notNull(),
  connectorId: uuid("connector_id"), sourceId: uuid("source_id"), artifactId: uuid("artifact_id"),
  probeType: text("probe_type").notNull(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull(), completedAt: timestamp("completed_at", { withTimezone: true }).notNull(),
}, (table) => [
  check("verification_probe_exactly_one_target", sql`(${table.sourceId} IS NULL) <> (${table.artifactId} IS NULL)`),
  foreignKey({ columns: [table.organizationId, table.verificationRunId], foreignColumns: [verificationRuns.organizationId, verificationRuns.id] }),
  foreignKey({ columns: [table.organizationId, table.connectorId], foreignColumns: [connectors.organizationId, connectors.id] }),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
  foreignKey({ columns: [table.organizationId, table.artifactId], foreignColumns: [artifacts.organizationId, artifacts.id] }),
]);
export const verificationResults = pgTable("verification_results", {
  id: id(), organizationId: tenantId(), probeId: uuid("probe_id").notNull(), outcome: text("outcome").notNull(),
  verdict: text("verdict").notNull(), confidence: numeric("confidence"), limitation: text("limitation"),
  observedAt: timestamp("observed_at", { withTimezone: true }).notNull(),
}, (table) => [
  unique().on(table.organizationId, table.probeId),
  foreignKey({ columns: [table.organizationId, table.probeId], foreignColumns: [verificationProbes.organizationId, verificationProbes.id] }),
]);
export const resurrectionEvents = pgTable("resurrection_events", {
  id: id(), organizationId: tenantId(), projectId: uuid("project_id").notNull(), tombstoneId: uuid("tombstone_id").notNull(),
  fingerprintDigest: text("fingerprint_digest").notNull(), disposition: text("disposition").notNull(), detectedAt: created(),
  resolution: text("resolution"),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
}, (table) => [
  unique().on(table.organizationId, table.id), index().on(table.organizationId, table.detectedAt),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.tombstoneId], foreignColumns: [tombstones.organizationId, tombstones.id] }),
]);
export const evidenceRecords = pgTable("evidence_records", {
  id: id(), organizationId: tenantId(), deletionRequestId: uuid("deletion_request_id").notNull(),
  evidenceType: text("evidence_type").notNull(), objectRef: text("object_ref"), digest: text("digest").notNull(),
  metadata: jsonb("metadata").notNull().default({}), createdAt: created(),
}, (table) => [foreignKey({ columns: [table.organizationId, table.deletionRequestId], foreignColumns: [deletionRequests.organizationId, deletionRequests.id] })]);
export const deletionReceipts = pgTable("deletion_receipts", {
  id: id(), organizationId: tenantId(), deletionRequestId: uuid("deletion_request_id").notNull(), version: text("version").notNull(),
  payload: text("payload").notNull(), digest: text("digest").notNull(), signature: text("signature").notNull(),
  keyId: text("key_id").notNull(), issuedAt: created(),
}, (table) => [
  index().on(table.organizationId, table.deletionRequestId, table.issuedAt),
  foreignKey({ columns: [table.organizationId, table.deletionRequestId], foreignColumns: [deletionRequests.organizationId, deletionRequests.id] }),
]);
export const auditEvents = pgTable("audit_events", {
  id: id(), organizationId: tenantId(), actorId: uuid("actor_id"), action: text("action").notNull(),
  subjectId: uuid("subject_id").notNull(), requestId: text("request_id").notNull(),
  metadata: jsonb("metadata").notNull().default({}), occurredAt: created(),
}, (table) => [index().on(table.organizationId, table.subjectId, table.occurredAt)]);
