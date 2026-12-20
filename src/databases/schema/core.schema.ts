import { sql } from "drizzle-orm";
import { ConnectorCapability, LineageRelationship, MembershipStatus, ResourceStatus, SourceType } from "@afterimage/contracts";
import {
  boolean, check, foreignKey, index, integer, jsonb, pgTable, primaryKey, text, timestamp, unique, uuid,
} from "drizzle-orm/pg-core";

const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();
const id = () => uuid("id").primaryKey().defaultRandom();

export const organizations = pgTable("organizations", {
  id: id(), name: text("name").notNull(), slug: text("slug").notNull().unique(),
  status: text("status").notNull().default(ResourceStatus.Active), createdAt: created(), updatedAt: updated(),
});
export const users = pgTable("users", {
  id: id(), identitySubject: text("identity_subject").notNull().unique(),
  email: text("email"), displayName: text("display_name"), createdAt: created(),
});
export const organizationMembers = pgTable("organization_members", {
  organizationId: uuid("organization_id").notNull().references(() => organizations.id),
  userId: uuid("user_id").notNull().references(() => users.id), role: text("role").notNull(),
  status: text("status").notNull().default(MembershipStatus.Active), invitedAt: timestamp("invited_at", { withTimezone: true }),
  createdAt: created(),
}, (table) => [primaryKey({ columns: [table.organizationId, table.userId] })]);
export const projects = pgTable("projects", {
  id: id(), organizationId: uuid("organization_id").notNull().references(() => organizations.id),
  name: text("name").notNull(), description: text("description").notNull().default(""),
  status: text("status").notNull().default(ResourceStatus.Active), createdAt: created(), updatedAt: updated(),
}, (table) => [unique().on(table.organizationId, table.id), index().on(table.organizationId, table.status)]);
export const connectors = pgTable("connectors", {
  id: id(), organizationId: uuid("organization_id").notNull(), projectId: uuid("project_id").notNull(),
  name: text("name").notNull(), systemKind: text("system_kind").notNull(), endpointRef: text("endpoint_ref").notNull(),
  capabilities: jsonb("capabilities").$type<ConnectorCapability[]>().notNull().default([]), status: text("status").notNull().default(ResourceStatus.Configured),
  secretRef: text("secret_ref"), lastHealthAt: timestamp("last_health_at", { withTimezone: true }),
  createdAt: created(), updatedAt: updated(),
}, (table) => [
  unique().on(table.organizationId, table.id), index().on(table.organizationId, table.projectId),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
]);
export const sources = pgTable("sources", {
  id: id(), organizationId: uuid("organization_id").notNull(), projectId: uuid("project_id").notNull(),
  connectorId: uuid("connector_id").notNull(), externalId: text("external_id").notNull(), name: text("name").notNull(),
  sourceType: text("source_type").notNull().default(SourceType.Document), contentHash: text("content_hash").notNull(),
  status: text("status").notNull().default(ResourceStatus.Active), metadata: jsonb("metadata").notNull().default({}),
  legalHold: boolean("legal_hold").notNull().default(false), deletedAt: timestamp("deleted_at", { withTimezone: true }),
  createdAt: created(), updatedAt: updated(),
}, (table) => [
  unique().on(table.organizationId, table.id), unique().on(table.organizationId, table.projectId, table.connectorId, table.externalId),
  index().on(table.organizationId, table.projectId, table.status),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.connectorId], foreignColumns: [connectors.organizationId, connectors.id] }),
]);
export const sourceVersions = pgTable("source_versions", {
  id: id(), organizationId: uuid("organization_id").notNull(), sourceId: uuid("source_id").notNull(),
  version: integer("version").notNull(), contentHash: text("content_hash").notNull(),
  metadata: jsonb("metadata").notNull().default({}), createdAt: created(),
}, (table) => [unique().on(table.organizationId, table.sourceId, table.version),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
]);
export const artifacts = pgTable("artifacts", {
  id: id(), organizationId: uuid("organization_id").notNull(), projectId: uuid("project_id").notNull(),
  sourceId: uuid("source_id").notNull(), connectorId: uuid("connector_id").notNull(), kind: text("kind").notNull(),
  locator: text("locator").notNull(), status: text("status").notNull().default(ResourceStatus.Active), createdAt: created(),
}, (table) => [
  unique().on(table.organizationId, table.id), index().on(table.organizationId, table.sourceId),
  index().on(table.organizationId, table.connectorId),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
  foreignKey({ columns: [table.organizationId, table.connectorId], foreignColumns: [connectors.organizationId, connectors.id] }),
]);
export const lineageEdges = pgTable("lineage_edges", {
  id: id(), organizationId: uuid("organization_id").notNull(), projectId: uuid("project_id").notNull(),
  sourceId: uuid("source_id").notNull(), parentArtifactId: uuid("parent_artifact_id"),
  childArtifactId: uuid("child_artifact_id").notNull(), relationship: text("relationship").notNull().default(LineageRelationship.DerivedFrom), createdAt: created(),
}, (table) => [
  unique().on(table.organizationId, table.parentArtifactId, table.childArtifactId),
  index().on(table.organizationId, table.parentArtifactId), index().on(table.organizationId, table.childArtifactId),
  check("lineage_edges_no_self_parent", sql`${table.parentArtifactId} IS NULL OR ${table.parentArtifactId} <> ${table.childArtifactId}`),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.sourceId], foreignColumns: [sources.organizationId, sources.id] }),
  foreignKey({ columns: [table.organizationId, table.childArtifactId], foreignColumns: [artifacts.organizationId, artifacts.id] }),
  foreignKey({ columns: [table.organizationId, table.parentArtifactId], foreignColumns: [artifacts.organizationId, artifacts.id] }),
]);
