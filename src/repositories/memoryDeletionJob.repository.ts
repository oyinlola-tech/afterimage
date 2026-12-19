import { DeletionJobStatus } from "../enums";
import { DELETION_JOB_LIMITS } from "@afterimage/contracts";
import type { DeletionJob } from "../models";

export function createMemoryDeletionJobRepository(table: Map<string, DeletionJob>) {
  return {
    async insert(job: DeletionJob) {
      table.set(job.id, structuredClone(job));
    },
    async claim(organizationId: string, jobId: string, startedAt: string, leaseExpiredAt: string) {
      const job = table.get(jobId);
      const canClaim = job?.status === DeletionJobStatus.Pending ||
        (job?.status === DeletionJobStatus.Processing && job.startedAt !== null && job.startedAt <= leaseExpiredAt);
      if (!job || job.organizationId !== organizationId || !canClaim || job.claimCount >= DELETION_JOB_LIMITS.maxClaims) return null;
      const claimed = {
        ...job,
        status: DeletionJobStatus.Processing,
        startedAt,
        claimCount: job.claimCount + 1,
      };
      table.set(jobId, claimed);
      return structuredClone(claimed);
    },
    async complete(organizationId: string, jobId: string, completedAt: string) {
      const job = table.get(jobId);
      if (job?.organizationId === organizationId) {
        table.set(jobId, { ...job, status: DeletionJobStatus.Completed, completedAt });
      }
    },
    async release(organizationId: string, jobId: string, startedAt: string) {
      const job = table.get(jobId);
      if (job?.organizationId === organizationId && job.startedAt === startedAt) {
        table.set(jobId, { ...job, status: DeletionJobStatus.Pending, startedAt: null });
      }
    },
    async fail(organizationId: string, jobId: string, completedAt: string) {
      const job = table.get(jobId);
      if (job?.organizationId === organizationId) {
        table.set(jobId, { ...job, status: DeletionJobStatus.Failed, completedAt });
      }
    },
    async findById(organizationId: string, jobId: string) {
      const job = table.get(jobId);
      return job?.organizationId === organizationId ? structuredClone(job) : null;
    },
    async findByAttemptId(organizationId: string, attemptId: string) {
      const job = [...table.values()].find((record) =>
        record.organizationId === organizationId && record.attemptId === attemptId);
      return job ? structuredClone(job) : null;
    },
  };
}
