import { foreignKey, pgTable, primaryKey, real, text, uuid } from "drizzle-orm/pg-core";
import { connectors, projects } from "./core.schema";

export const controlledRetrievalRecords = pgTable("controlled_retrieval_records", {
  organizationId: uuid("organization_id").notNull(),
  projectId: uuid("project_id").notNull(),
  connectorId: uuid("connector_id").notNull(),
  locator: text("locator").notNull(),
  embedding: real("embedding").array().notNull(),
}, (table) => [
  primaryKey({ columns: [table.organizationId, table.projectId, table.connectorId, table.locator] }),
  foreignKey({ columns: [table.organizationId, table.projectId], foreignColumns: [projects.organizationId, projects.id] }),
  foreignKey({ columns: [table.organizationId, table.connectorId], foreignColumns: [connectors.organizationId, connectors.id] }),
]);
