import { and, eq, lt, or } from "drizzle-orm";
import { DELETION_JOB_LIMITS } from "@afterimage/contracts";
import { DeletionJobStatus } from "../enums";
import { deletionJobStatusSchema } from "@afterimage/contracts";
import type { PostgresTransaction } from "../databases";
import { deletionJobs } from "../databases/schema";
import { artifactRecordSchema } from "@afterimage/contracts";
import type { DeletionJob } from "../models";
import type { DeletionExecutionRepositories } from "../interfaces";

type JobPort = DeletionExecutionRepositories["deletionJobs"];

export function createPostgresDeletionJobRepository(transaction: PostgresTransaction): JobPort {
  return {
    async insert(job) {
      await transaction.insert(deletionJobs).values({
        id: job.id,
        organizationId: job.organizationId,
        deletionRequestId: job.deletionId,
        attemptId: job.attemptId,
        executionKey: job.executionKey,
        attemptNumber: job.attemptNumber,
        claimCount: job.claimCount,
        connectorId: job.connectorId,
        artifact: job.artifact,
        status: job.status,
        createdAt: new Date(job.createdAt),
        startedAt: job.startedAt ? new Date(job.startedAt) : null,
        completedAt: job.completedAt ? new Date(job.completedAt) : null,
      });
    },
    async claim(organizationId, jobId, startedAt, leaseExpiredAt) {
      const current = await transaction.select({ claimCount: deletionJobs.claimCount })
        .from(deletionJobs).where(and(
          eq(deletionJobs.organizationId, organizationId), eq(deletionJobs.id, jobId),
        )).limit(1);
      if (!current[0] || current[0].claimCount >= DELETION_JOB_LIMITS.maxClaims) return null;
      const rows = await transaction.update(deletionJobs).set({
        status: DeletionJobStatus.Processing,
        startedAt: new Date(startedAt),
        claimCount: current[0].claimCount + 1,
      }).where(and(
        eq(deletionJobs.organizationId, organizationId),
        eq(deletionJobs.id, jobId),
        or(
          eq(deletionJobs.status, DeletionJobStatus.Pending),
          and(eq(deletionJobs.status, DeletionJobStatus.Processing), lt(deletionJobs.startedAt, new Date(leaseExpiredAt))),
        ),
        lt(deletionJobs.claimCount, DELETION_JOB_LIMITS.maxClaims),
      )).returning();
      return rows[0] ? mapJob(rows[0]) : null;
    },
    async complete(organizationId, jobId, completedAt) {
      await transaction.update(deletionJobs).set({
        status: DeletionJobStatus.Completed,
        completedAt: new Date(completedAt),
      }).where(and(eq(deletionJobs.organizationId, organizationId), eq(deletionJobs.id, jobId)));
    },
    async release(organizationId, jobId, startedAt) {
      await transaction.update(deletionJobs).set({
        status: DeletionJobStatus.Pending,
        startedAt: null,
      }).where(and(
        eq(deletionJobs.organizationId, organizationId),
        eq(deletionJobs.id, jobId),
        eq(deletionJobs.status, DeletionJobStatus.Processing),
        eq(deletionJobs.startedAt, new Date(startedAt)),
      ));
    },
    async fail(organizationId, jobId, completedAt) {
      await transaction.update(deletionJobs).set({
        status: DeletionJobStatus.Failed,
        completedAt: new Date(completedAt),
      }).where(and(eq(deletionJobs.organizationId, organizationId), eq(deletionJobs.id, jobId)));
    },
    async findById(organizationId, jobId) {
      const rows = await transaction.select().from(deletionJobs).where(and(
        eq(deletionJobs.organizationId, organizationId), eq(deletionJobs.id, jobId),
      )).limit(1);
      return rows[0] ? mapJob(rows[0]) : null;
    },
    async findByAttemptId(organizationId, attemptId) {
      const rows = await transaction.select().from(deletionJobs).where(and(
        eq(deletionJobs.organizationId, organizationId), eq(deletionJobs.attemptId, attemptId),
      )).limit(1);
      return rows[0] ? mapJob(rows[0]) : null;
    },
  };
}

function mapJob(row: typeof deletionJobs.$inferSelect): DeletionJob {
  return {
    id: row.id,
    organizationId: row.organizationId,
    deletionId: row.deletionRequestId,
    attemptId: row.attemptId,
    executionKey: row.executionKey,
    attemptNumber: row.attemptNumber,
    claimCount: row.claimCount,
    connectorId: row.connectorId,
    artifact: artifactRecordSchema.parse(row.artifact),
    status: deletionJobStatusSchema.parse(row.status),
    createdAt: row.createdAt.toISOString(),
    startedAt: row.startedAt?.toISOString() ?? null,
    completedAt: row.completedAt?.toISOString() ?? null,
  };
}
