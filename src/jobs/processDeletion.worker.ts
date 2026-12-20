import {
  AuditAction,
  ConnectorCapability,
  DeletionAttemptErrorClass,
  DeletionAttemptResult,
  DeletionJobStatus,
  DeletionStatus,
  RetryState,
} from "../enums";
import type {
  Clock,
  DeletionConnectorRegistry,
  DeletionExecutionRepositories,
  DeletionExecutionUnitOfWork,
  IdGenerator,
} from "../interfaces";
import type { DeletionAttempt, DeletionJob } from "../models";
import { notFound } from "../errors";
import { DELETION_JOB_LIMITS } from "@afterimage/contracts";

type Dependencies = {
  unitOfWork: DeletionExecutionUnitOfWork;
  connectors: DeletionConnectorRegistry;
  clock: Clock;
  ids: IdGenerator;
};

type Claim = {
  job: DeletionJob | null;
  connector?: Awaited<ReturnType<DeletionExecutionRepositories["connectors"]["findById"]>>;
  outcome: "claimed" | "busy" | "skipped" | "processed";
};

export async function processDeletionJob(
  organizationId: string,
  jobId: string,
  dependencies: Dependencies,
): Promise<"processed" | "busy" | "skipped"> {
  const startedAt = dependencies.clock.now().toISOString();
  const leaseExpiredAt = new Date(
    Date.parse(startedAt) - DELETION_JOB_LIMITS.claimLeaseMilliseconds,
  ).toISOString();
  const claim = await claimJob(organizationId, jobId, startedAt, leaseExpiredAt, dependencies);
  if (claim.outcome !== "claimed") return claim.outcome;
  if (!claim.job || !claim.connector) return "skipped";

  let result: DeletionAttemptResult;
  if (!claim.connector.capabilities.includes(ConnectorCapability.Delete)) {
    result = DeletionAttemptResult.Unsupported;
  } else {
    const adapter = dependencies.connectors.forSystem(claim.connector.systemKind);
    try {
      result = adapter
        ? await adapter.deleteArtifact({
          organizationId,
          connector: claim.connector,
          artifact: claim.job.artifact,
          attemptNumber: claim.job.attemptNumber,
          idempotencyKey: `${claim.job.executionKey}:${claim.job.attemptId}`,
        })
        : DeletionAttemptResult.Unsupported;
    } catch (error) {
      const shouldRetry = await retryOrFail(claim.job, startedAt, dependencies);
      if (shouldRetry) throw error;
      return "processed";
    }
  }
  if (result === DeletionAttemptResult.Failed) {
    const shouldRetry = await retryOrFail(claim.job, startedAt, dependencies);
    return shouldRetry ? "busy" : "processed";
  }
  await completeJob(organizationId, jobId, claim.job, result, startedAt, dependencies);
  return "processed";
}

async function claimJob(
  organizationId: string,
  jobId: string,
  startedAt: string,
  leaseExpiredAt: string,
  dependencies: Dependencies,
): Promise<Claim> {
  return dependencies.unitOfWork.transaction(organizationId, async (repositories) => {
    const job = await repositories.deletionJobs.claim(organizationId, jobId, startedAt, leaseExpiredAt);
    if (!job) {
      const exhausted = await failExhaustedJob(organizationId, jobId, startedAt, dependencies, repositories);
      if (exhausted) return { job: null, outcome: "processed" };
      const current = await repositories.deletionJobs.findById(organizationId, jobId);
      return { job: null, outcome: current?.status === DeletionJobStatus.Processing ? "busy" : "skipped" };
    }
    const connector = await repositories.connectors.findById(organizationId, job.connectorId);
    if (!connector) throw notFound("Connector");
    return { job, connector, outcome: "claimed" };
  });
}

async function completeJob(
  organizationId: string,
  jobId: string,
  job: DeletionJob,
  result: DeletionAttemptResult,
  startedAt: string,
  dependencies: Dependencies,
): Promise<void> {
  const completedAt = dependencies.clock.now().toISOString();
  await dependencies.unitOfWork.transaction(organizationId, async (repositories) => {
    const attempt = await findAttempt(job, repositories);
    const deletion = await repositories.deletions.findById(organizationId, job.deletionId);
    if (!deletion) throw notFound("Deletion request");
    await repositories.deletionAttempts.update({
      ...attempt,
      result,
      errorClass: null,
      retryState: result === DeletionAttemptResult.Unsupported ? RetryState.NotApplicable : RetryState.NotScheduled,
      startedAt,
      completedAt,
    });
    await repositories.deletionJobs.complete(organizationId, jobId, completedAt);
    await recordCompletionAudit(deletion, job, completedAt, dependencies, repositories);
    const attempts = await repositories.deletionAttempts.findAll(organizationId, { deletionId: job.deletionId });
    await updateDeletionStatus(organizationId, deletion.id, attempts.map((item) => item.id === attempt.id
      ? { ...attempt, result, errorClass: null, startedAt, completedAt }
      : item), completedAt, repositories);
  });
}

async function retryOrFail(job: DeletionJob, startedAt: string, dependencies: Dependencies): Promise<boolean> {
  const completedAt = dependencies.clock.now().toISOString();
  return dependencies.unitOfWork.transaction(job.organizationId, async (repositories) => {
    const attempt = await findAttempt(job, repositories);
    if (job.claimCount < DELETION_JOB_LIMITS.maxClaims) {
      await repositories.deletionJobs.release(job.organizationId, job.id, startedAt);
      return true;
    }
    const deletion = await repositories.deletions.findById(job.organizationId, job.deletionId);
    if (!deletion) throw notFound("Deletion request");
    await repositories.deletionAttempts.update({
      ...attempt,
      result: DeletionAttemptResult.Failed,
      errorClass: DeletionAttemptErrorClass.AdapterFailure,
      retryState: RetryState.Exhausted,
      startedAt,
      completedAt,
    });
    await repositories.deletionJobs.fail(job.organizationId, job.id, completedAt);
    await repositories.deletions.update({ ...deletion, status: DeletionStatus.Failed, completedAt });
    await recordCompletionAudit(deletion, job, completedAt, dependencies, repositories);
    return false;
  });
}

async function findAttempt(job: DeletionJob, repositories: DeletionExecutionRepositories): Promise<DeletionAttempt> {
  const attempts = await repositories.deletionAttempts.findAll(job.organizationId, { deletionId: job.deletionId });
  const attempt = attempts.find(({ id }) => id === job.attemptId);
  if (!attempt) throw notFound("Deletion attempt");
  return attempt;
}

async function recordCompletionAudit(
  deletion: { id: string; requestedBy: string },
  job: DeletionJob,
  occurredAt: string,
  dependencies: Dependencies,
  repositories: DeletionExecutionRepositories,
): Promise<void> {
  await repositories.auditEvents.insert({
    id: dependencies.ids.next(),
    organizationId: job.organizationId,
    action: AuditAction.DeletionExecutionCompleted,
    actorId: deletion.requestedBy,
    subjectId: deletion.id,
    requestId: job.id,
    occurredAt,
  });
}

async function updateDeletionStatus(
  organizationId: string,
  deletionId: string,
  attempts: DeletionAttempt[],
  completedAt: string,
  repositories: DeletionExecutionRepositories,
): Promise<void> {
  const latestByScope = new Map<string, DeletionAttempt>();
  for (const attempt of attempts) {
    const current = latestByScope.get(attempt.scopeKey);
    if (!current || attempt.attemptNumber > current.attemptNumber) latestByScope.set(attempt.scopeKey, attempt);
  }
  const latestAttempts = [...latestByScope.values()];
  if (latestAttempts.some(({ result }) => result === DeletionAttemptResult.Pending)) return;
  if (latestAttempts.some(({ result }) => result === DeletionAttemptResult.SimulatedDeleted || result === DeletionAttemptResult.SimulatedRetained)) return;
  const deletion = await repositories.deletions.findById(organizationId, deletionId);
  if (!deletion) throw notFound("Deletion request");
  const allDeleted = latestAttempts.every(({ result }) => result === DeletionAttemptResult.Deleted);
  await repositories.deletions.update({
    ...deletion,
    status: allDeleted ? DeletionStatus.Verifying : DeletionStatus.Failed,
    completedAt: allDeleted ? null : completedAt,
  });
}

async function failExhaustedJob(
  organizationId: string,
  jobId: string,
  completedAt: string,
  dependencies: Dependencies,
  repositories: DeletionExecutionRepositories,
): Promise<boolean> {
  const job = await repositories.deletionJobs.findById(organizationId, jobId);
  if (!job || job.claimCount < DELETION_JOB_LIMITS.maxClaims || job.status !== DeletionJobStatus.Processing) return false;
  const attempt = await findAttempt(job, repositories);
  const deletion = await repositories.deletions.findById(organizationId, job.deletionId);
  if (!deletion) throw notFound("Deletion request");
  await repositories.deletionAttempts.update({
    ...attempt,
    result: DeletionAttemptResult.Failed,
    errorClass: DeletionAttemptErrorClass.WorkerClaimsExhausted,
    retryState: RetryState.Exhausted,
    startedAt: job.startedAt,
    completedAt,
  });
  await repositories.deletionJobs.fail(organizationId, jobId, completedAt);
  await repositories.deletions.update({ ...deletion, status: DeletionStatus.Failed, completedAt });
  await recordCompletionAudit(deletion, job, completedAt, dependencies, repositories);
  return true;
}
