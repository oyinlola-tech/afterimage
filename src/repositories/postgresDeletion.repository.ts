import { and, asc, eq, type SQL } from "drizzle-orm";
import { deletionScopeSchema, deletionStatusSchema } from "../../packages/contracts/src/schemas";
import { ERROR_MESSAGES, conflict, isUniqueConstraintViolation, notFound } from "../errors";
import { deletionRequests, tombstones, users } from "../databases/schema";
import type { PostgresTransaction } from "../databases";
import type { Deletion, Tombstone } from "../models";
import { findPostgresUser } from "./postgresIdentity.repository";

export function createPostgresDeletionRepositories(transaction: PostgresTransaction) {
  return {
    deletions: {
      async insert(deletion: Deletion) {
        const actor = await findPostgresUser(transaction, deletion.requestedBy);
        if (!actor) throw notFound("User identity");
        try {
          await transaction.insert(deletionRequests).values({
            id: deletion.id,
            organizationId: deletion.organizationId,
            projectId: deletion.projectId,
            sourceId: deletion.sourceId,
            requestedBy: actor.id,
            idempotencyKey: deletion.idempotencyKey,
            reason: deletion.reason,
            status: deletion.status,
            scope: { artifactIds: deletion.artifactIds, checks: deletion.checks },
            requestedAt: new Date(deletion.requestedAt),
            completedAt: deletion.completedAt ? new Date(deletion.completedAt) : null,
          });
        } catch (error) {
          if (isUniqueConstraintViolation(error)) {
            throw conflict(ERROR_MESSAGES.IdempotencyKeyReused);
          }
          throw error;
        }
      },
      async findById(organizationId: string, id: string) {
        const rows = await findDeletionRows(transaction, organizationId, { id });
        return rows[0] ? mapDeletion(rows[0]) : null;
      },
      async findAll(organizationId: string, filter?: Partial<Deletion>) {
        const rows = await findDeletionRows(transaction, organizationId, filter);
        return rows.map(mapDeletion);
      },
    },
    tombstones: {
      async insert(tombstone: Tombstone) {
        try {
          await transaction.insert(tombstones).values({
            id: tombstone.id,
            organizationId: tombstone.organizationId,
            projectId: tombstone.projectId,
            sourceId: tombstone.sourceId,
            deletionRequestId: tombstone.deletionId,
            fingerprintDigest: tombstone.fingerprintDigest,
            createdAt: new Date(tombstone.createdAt),
          });
        } catch (error) {
          if (isUniqueConstraintViolation(error)) {
            throw conflict(ERROR_MESSAGES.TombstoneAlreadyExists);
          }
          throw error;
        }
      },
      async findAll(organizationId: string, filter?: Partial<Tombstone>) {
        const conditions: SQL[] = [eq(tombstones.organizationId, organizationId)];
        if (filter?.id) conditions.push(eq(tombstones.id, filter.id));
        if (filter?.sourceId) conditions.push(eq(tombstones.sourceId, filter.sourceId));
        if (filter?.deletionId) conditions.push(eq(tombstones.deletionRequestId, filter.deletionId));
        if (filter?.projectId) conditions.push(eq(tombstones.projectId, filter.projectId));
        if (filter?.fingerprintDigest) conditions.push(eq(tombstones.fingerprintDigest, filter.fingerprintDigest));
        const rows = await transaction.select().from(tombstones).where(and(...conditions))
          .orderBy(asc(tombstones.createdAt), asc(tombstones.id));
        return rows.map(mapTombstone);
      },
    },
  };
}

async function findDeletionRows(
  transaction: PostgresTransaction,
  organizationId: string,
  filter?: Partial<Deletion>,
) {
  const conditions: SQL[] = [eq(deletionRequests.organizationId, organizationId)];
  if (filter?.id) conditions.push(eq(deletionRequests.id, filter.id));
  if (filter?.sourceId) conditions.push(eq(deletionRequests.sourceId, filter.sourceId));
  if (filter?.projectId) conditions.push(eq(deletionRequests.projectId, filter.projectId));
  if (filter?.idempotencyKey) conditions.push(eq(deletionRequests.idempotencyKey, filter.idempotencyKey));
  if (filter?.status) conditions.push(eq(deletionRequests.status, filter.status));
  return transaction.select({
    id: deletionRequests.id,
    organizationId: deletionRequests.organizationId,
    projectId: deletionRequests.projectId,
    sourceId: deletionRequests.sourceId,
    requestedBy: users.identitySubject,
    idempotencyKey: deletionRequests.idempotencyKey,
    reason: deletionRequests.reason,
    status: deletionRequests.status,
    scope: deletionRequests.scope,
    requestedAt: deletionRequests.requestedAt,
    completedAt: deletionRequests.completedAt,
  }).from(deletionRequests)
    .innerJoin(users, eq(deletionRequests.requestedBy, users.id))
    .where(and(...conditions))
    .orderBy(asc(deletionRequests.requestedAt), asc(deletionRequests.id));
}

function mapDeletion(row: Awaited<ReturnType<typeof findDeletionRows>>[number]): Deletion {
  const scope = deletionScopeSchema.parse(row.scope);
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    sourceId: row.sourceId,
    status: deletionStatusSchema.parse(row.status),
    reason: row.reason,
    idempotencyKey: row.idempotencyKey,
    requestedBy: row.requestedBy,
    artifactIds: scope.artifactIds,
    checks: scope.checks,
    requestedAt: row.requestedAt.toISOString(),
    completedAt: row.completedAt?.toISOString() ?? null,
  };
}

function mapTombstone(row: typeof tombstones.$inferSelect): Tombstone {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    sourceId: row.sourceId,
    deletionId: row.deletionRequestId,
    fingerprintDigest: row.fingerprintDigest,
    createdAt: row.createdAt.toISOString(),
  };
}
