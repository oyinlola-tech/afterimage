import { and, asc, count, eq } from "drizzle-orm";
import { connectors } from "../databases/schema";
import { systemKindSchema } from "@afterimage/contracts";
import type { PostgresTransaction } from "../databases";
import type { TenantRepository } from "../interfaces";
import type { Connector } from "../models";
import type { PageRequest } from "../types";

type ConnectorPort = Pick<TenantRepository<Connector>, "insert" | "findById" | "findAll" | "list">;

export function createPostgresConnectorRepository(transaction: PostgresTransaction): ConnectorPort {
  return {
    async insert(connector) {
      await transaction.insert(connectors).values({
        id: connector.id,
        organizationId: connector.organizationId,
        projectId: connector.projectId,
        name: connector.name,
        systemKind: connector.systemKind,
        endpointRef: connector.endpointRef,
        capabilities: connector.capabilities,
        createdAt: new Date(connector.createdAt),
      });
    },
    async findById(organizationId, id) {
      const [row] = await transaction.select().from(connectors).where(and(
        eq(connectors.organizationId, organizationId),
        eq(connectors.id, id),
      )).limit(1);
      return row ? mapConnector(row) : null;
    },
    async findAll(organizationId, filter) {
      const rows = await transaction.select().from(connectors).where(and(
        eq(connectors.organizationId, organizationId),
        filter?.projectId ? eq(connectors.projectId, filter.projectId) : undefined,
      )).orderBy(asc(connectors.createdAt), asc(connectors.id));
      return rows.map(mapConnector);
    },
    async list(organizationId, page: PageRequest, filter) {
      const where = and(
        eq(connectors.organizationId, organizationId),
        filter?.projectId ? eq(connectors.projectId, filter.projectId) : undefined,
      );
      const [rows, [summary]] = await Promise.all([
        transaction.select().from(connectors).where(where)
          .orderBy(asc(connectors.createdAt), asc(connectors.id)).limit(page.limit).offset(page.offset),
        transaction.select({ total: count() }).from(connectors).where(where),
      ]);
      return {
        items: rows.map(mapConnector),
        total: summary?.total ?? 0,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

function mapConnector(row: typeof connectors.$inferSelect): Connector {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    name: row.name,
    systemKind: systemKindSchema.parse(row.systemKind),
    endpointRef: row.endpointRef,
    capabilities: row.capabilities,
    createdAt: row.createdAt.toISOString(),
  };
}
