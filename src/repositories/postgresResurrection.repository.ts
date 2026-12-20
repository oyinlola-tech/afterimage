import { and, count, desc, eq } from "drizzle-orm";
import { resurrectionDispositionSchema, resurrectionResolutionSchema } from "@afterimage/contracts";
import { resurrectionEvents, tombstones } from "../databases/schema";
import type { PostgresTransaction } from "../databases";
import type { TenantRepository } from "../interfaces";
import type { ResurrectionEvent } from "../models";
import type { PageRequest } from "../types";

type ResurrectionPort = Pick<TenantRepository<ResurrectionEvent>, "insert" | "update" | "findById" | "list">;

export function createPostgresResurrectionRepository(transaction: PostgresTransaction): ResurrectionPort {
  return {
    async insert(event) {
      await transaction.insert(resurrectionEvents).values({
        id: event.id,
        organizationId: event.organizationId,
        projectId: event.projectId,
        tombstoneId: event.tombstoneId,
        fingerprintDigest: event.fingerprintDigest,
        disposition: event.disposition,
        detectedAt: new Date(event.detectedAt),
        resolution: event.resolution,
        resolvedAt: event.resolvedAt ? new Date(event.resolvedAt) : null,
      });
    },
    async findById(organizationId, id) {
      const rows = await transaction.select({
        id: resurrectionEvents.id,
        organizationId: resurrectionEvents.organizationId,
        projectId: resurrectionEvents.projectId,
        tombstoneId: resurrectionEvents.tombstoneId,
        sourceId: tombstones.sourceId,
        fingerprintDigest: resurrectionEvents.fingerprintDigest,
        disposition: resurrectionEvents.disposition,
        detectedAt: resurrectionEvents.detectedAt,
        resolution: resurrectionEvents.resolution,
        resolvedAt: resurrectionEvents.resolvedAt,
      }).from(resurrectionEvents).innerJoin(tombstones, and(
        eq(resurrectionEvents.organizationId, tombstones.organizationId),
        eq(resurrectionEvents.tombstoneId, tombstones.id),
      )).where(and(eq(resurrectionEvents.organizationId, organizationId), eq(resurrectionEvents.id, id)))
        .limit(1).for("update", { of: resurrectionEvents });
      return rows[0] ? mapResurrectionEvent(rows[0]) : null;
    },
    async update(event) {
      await transaction.update(resurrectionEvents).set({
        resolution: event.resolution,
        resolvedAt: event.resolvedAt ? new Date(event.resolvedAt) : null,
      }).where(and(
        eq(resurrectionEvents.organizationId, event.organizationId),
        eq(resurrectionEvents.id, event.id),
      ));
    },
    async list(organizationId, page: PageRequest, filter) {
      const conditions = [eq(resurrectionEvents.organizationId, organizationId)];
      if (filter?.projectId) conditions.push(eq(resurrectionEvents.projectId, filter.projectId));
      if (filter?.sourceId) conditions.push(eq(tombstones.sourceId, filter.sourceId));
      const where = and(...conditions);
      const [rows, [summary]] = await Promise.all([
        transaction.select({
          id: resurrectionEvents.id,
          organizationId: resurrectionEvents.organizationId,
          projectId: resurrectionEvents.projectId,
          tombstoneId: resurrectionEvents.tombstoneId,
          sourceId: tombstones.sourceId,
          fingerprintDigest: resurrectionEvents.fingerprintDigest,
          disposition: resurrectionEvents.disposition,
          detectedAt: resurrectionEvents.detectedAt,
          resolution: resurrectionEvents.resolution,
          resolvedAt: resurrectionEvents.resolvedAt,
        }).from(resurrectionEvents)
          .innerJoin(tombstones, and(
            eq(resurrectionEvents.organizationId, tombstones.organizationId),
            eq(resurrectionEvents.tombstoneId, tombstones.id),
          )).where(where)
          .orderBy(desc(resurrectionEvents.detectedAt), desc(resurrectionEvents.id))
          .limit(page.limit).offset(page.offset),
        transaction.select({ total: count() }).from(resurrectionEvents)
          .innerJoin(tombstones, and(
            eq(resurrectionEvents.organizationId, tombstones.organizationId),
            eq(resurrectionEvents.tombstoneId, tombstones.id),
          )).where(where),
      ]);
      return {
        items: rows.map(mapResurrectionEvent),
        total: summary?.total ?? 0,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

function mapResurrectionEvent(row: {
  id: string;
  organizationId: string;
  projectId: string;
  tombstoneId: string;
  sourceId: string;
  fingerprintDigest: string;
  disposition: string;
  detectedAt: Date;
  resolution: string | null;
  resolvedAt: Date | null;
}): ResurrectionEvent {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    sourceId: row.sourceId,
    tombstoneId: row.tombstoneId,
    fingerprintDigest: row.fingerprintDigest,
    disposition: resurrectionDispositionSchema.parse(row.disposition),
    detectedAt: row.detectedAt.toISOString(),
    resolution: row.resolution ? resurrectionResolutionSchema.parse(row.resolution) : null,
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
  };
}
