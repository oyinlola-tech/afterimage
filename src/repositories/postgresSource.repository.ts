import { and, asc, count, eq, isNull, type SQL } from "drizzle-orm";
import type { PostgresTransaction } from "../databases";
import { sources } from "../databases/schema";
import { notFound } from "../errors";
import type { TenantRepository } from "../interfaces";
import type { Source } from "../models";
import type { PageRequest } from "../types";

export function createPostgresSourceRepository(
  transaction: PostgresTransaction,
): TenantRepository<Source> {
  return {
    async findById(organizationId, id) {
      const rows = await transaction.select().from(sources).where(and(
        eq(sources.organizationId, organizationId),
        eq(sources.id, id),
      )).limit(1);
      return rows[0] ? mapSource(rows[0]) : null;
    },
    async findAll(organizationId, filter) {
      const rows = await transaction.select().from(sources)
        .where(and(...sourceConditions(organizationId, filter)));
      return rows.map(mapSource);
    },
    async list(organizationId, page: PageRequest, filter) {
      const conditions = sourceConditions(organizationId, filter);
      const where = and(...conditions);
      const [rows, [summary]] = await Promise.all([
        transaction.select().from(sources).where(where)
          .orderBy(asc(sources.createdAt), asc(sources.id)).limit(page.limit).offset(page.offset),
        transaction.select({ total: count() }).from(sources).where(where),
      ]);
      return {
        items: rows.map(mapSource),
        total: summary?.total ?? 0,
        limit: page.limit,
        offset: page.offset,
      };
    },
    async insert(source) {
      await transaction.insert(sources).values({
        id: source.id,
        organizationId: source.organizationId,
        projectId: source.projectId,
        connectorId: source.connectorId,
        externalId: source.externalRef,
        name: source.name,
        contentHash: source.fingerprintDigest,
        legalHold: source.legalHold,
        deletedAt: source.deletedAt ? new Date(source.deletedAt) : null,
        createdAt: new Date(source.createdAt),
      });
    },
    async update(source) {
      const updated = await transaction.update(sources).set({
        projectId: source.projectId,
        connectorId: source.connectorId,
        externalId: source.externalRef,
        name: source.name,
        contentHash: source.fingerprintDigest,
        legalHold: source.legalHold,
        deletedAt: source.deletedAt ? new Date(source.deletedAt) : null,
      }).where(and(
        eq(sources.organizationId, source.organizationId),
        eq(sources.id, source.id),
      )).returning({ id: sources.id });
      if (!updated[0]) throw notFound("Source");
    },
  };
}

function sourceConditions(organizationId: string, filter?: Partial<Source>): SQL[] {
  const conditions: SQL[] = [eq(sources.organizationId, organizationId)];
  if (filter?.id) conditions.push(eq(sources.id, filter.id));
  if (filter?.projectId) conditions.push(eq(sources.projectId, filter.projectId));
  if (filter?.connectorId) conditions.push(eq(sources.connectorId, filter.connectorId));
  if (filter?.name) conditions.push(eq(sources.name, filter.name));
  if (filter?.externalRef) conditions.push(eq(sources.externalId, filter.externalRef));
  if (filter?.fingerprintDigest) conditions.push(eq(sources.contentHash, filter.fingerprintDigest));
  if (filter?.legalHold !== undefined) conditions.push(eq(sources.legalHold, filter.legalHold));
  if (filter?.deletedAt === null) conditions.push(isNull(sources.deletedAt));
  else if (filter?.deletedAt) conditions.push(eq(sources.deletedAt, new Date(filter.deletedAt)));
  if (filter?.createdAt) conditions.push(eq(sources.createdAt, new Date(filter.createdAt)));
  return conditions;
}

function mapSource(row: typeof sources.$inferSelect): Source {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    connectorId: row.connectorId,
    name: row.name,
    externalRef: row.externalId,
    fingerprintDigest: row.contentHash,
    legalHold: row.legalHold,
    deletedAt: row.deletedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}
