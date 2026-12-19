import { and, asc, eq } from "drizzle-orm";
import {
  deletionAttemptResultSchema,
  deletionAttemptErrorClassSchema,
  deletionOperationSchema,
  retryStateSchema,
} from "@afterimage/contracts";
import type { PostgresTransaction } from "../databases";
import { deletionAttempts } from "../databases/schema";
import type { DeletionAttempt } from "../models";
import type { TenantRepository } from "../interfaces";

type AttemptPort = Pick<TenantRepository<DeletionAttempt>, "insert" | "update" | "findAll">;

export function createPostgresDeletionAttemptRepository(transaction: PostgresTransaction): AttemptPort {
  return {
    async insert(attempt) {
      await transaction.insert(deletionAttempts).values({
        id: attempt.id,
        organizationId: attempt.organizationId,
        deletionRequestId: attempt.deletionId,
        executionKey: attempt.executionKey,
        scopeKey: attempt.scopeKey,
        connectorId: attempt.connectorId,
        artifactId: attempt.artifactId,
        attemptNumber: attempt.attemptNumber,
        operation: attempt.operation,
        result: attempt.result,
        errorClass: attempt.errorClass,
        retryState: attempt.retryState,
        startedAt: attempt.startedAt ? new Date(attempt.startedAt) : null,
        completedAt: attempt.completedAt ? new Date(attempt.completedAt) : null,
      });
    },
    async update(attempt) {
      await transaction.update(deletionAttempts).set({
        result: attempt.result,
        errorClass: attempt.errorClass,
        retryState: attempt.retryState,
        startedAt: attempt.startedAt ? new Date(attempt.startedAt) : null,
        completedAt: attempt.completedAt ? new Date(attempt.completedAt) : null,
      }).where(and(
        eq(deletionAttempts.organizationId, attempt.organizationId),
        eq(deletionAttempts.id, attempt.id),
      ));
    },
    async findAll(organizationId, filter) {
      const rows = await transaction.select().from(deletionAttempts).where(and(
        eq(deletionAttempts.organizationId, organizationId),
        filter?.deletionId ? eq(deletionAttempts.deletionRequestId, filter.deletionId) : undefined,
        filter?.connectorId ? eq(deletionAttempts.connectorId, filter.connectorId) : undefined,
        filter?.artifactId ? eq(deletionAttempts.artifactId, filter.artifactId) : undefined,
      )).orderBy(asc(deletionAttempts.attemptNumber), asc(deletionAttempts.startedAt));
      return rows.map(mapDeletionAttempt);
    },
  };
}

function mapDeletionAttempt(row: typeof deletionAttempts.$inferSelect): DeletionAttempt {
  return {
    id: row.id,
    organizationId: row.organizationId,
    deletionId: row.deletionRequestId,
    executionKey: row.executionKey,
    scopeKey: row.scopeKey,
    connectorId: row.connectorId,
    artifactId: row.artifactId,
    attemptNumber: row.attemptNumber,
    operation: deletionOperationSchema.parse(row.operation),
    result: deletionAttemptResultSchema.parse(row.result),
    errorClass: row.errorClass ? deletionAttemptErrorClassSchema.parse(row.errorClass) : null,
    retryState: retryStateSchema.parse(row.retryState),
    startedAt: row.startedAt?.toISOString() ?? null,
    completedAt: row.completedAt?.toISOString() ?? null,
  };
}
