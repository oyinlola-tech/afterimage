import {
  ArtifactKind,
  AuditAction,
  DeletionAttemptResult,
  DeletionJobStatus,
  DeletionOperation,
  DeletionScopeKind,
  DeletionStatus,
  Permission,
  RetryState,
} from "../../../enums";
import { ROLE_PERMISSIONS } from "../../../constants";
import { ERROR_MESSAGES, conflict, forbidden, notFound } from "../../../errors";
import { assertRetryableScopes, sameScopes, selectRequestedTargets } from "./retryScopes";
import type {
  Clock,
  DeletionExecutionRepositories,
  DeletionExecutionUnitOfWork,
  DeletionJobPublisher,
  IdGenerator,
} from "../../../interfaces";
import type { Artifact, DeletionAttempt, Source } from "../../../models";
import type { TenantContext } from "../../../types";
import { executeDeletionSchema, parseInput } from "../../../validators";

type Dependencies = {
  unitOfWork: DeletionExecutionUnitOfWork;
  ids: IdGenerator;
  clock: Clock;
  publisher: DeletionJobPublisher;
};

export async function executeDeletionCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<{
  deletionId: string;
  status: DeletionStatus;
  attempts: DeletionAttempt[];
  jobIds: string[];
  replayed: boolean;
}> {
  const request = parseInput(executeDeletionSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionExecute)) throw forbidden();

  const result = await dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    await repositories.lockDeletion?.(context.organizationId, request.deletionId);
    const deletion = await repositories.deletions.findById(context.organizationId, request.deletionId);
    if (!deletion) throw notFound("Deletion request");
    if (deletion.status === DeletionStatus.Verified || deletion.status === DeletionStatus.Held) {
      throw conflict(ERROR_MESSAGES.DeletionExecutionNotAllowed);
    }
    const source = (await repositories.sources.findAll(context.organizationId, { id: deletion.sourceId }))[0];
    if (!source) throw notFound("Source");
    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: deletion.projectId,
    });
    const targets = buildTargets(deletion.artifactIds, source, artifacts);
    const scopedTargets = selectRequestedTargets(targets, request.scopeKeys);
    const priorAttempts = await repositories.deletionAttempts.findAll(context.organizationId, {
      deletionId: deletion.id,
    });
    const replayedAttempts = priorAttempts.filter((attempt) => attempt.executionKey === request.idempotencyKey);
    if (replayedAttempts.length && !sameScopes(
      scopedTargets.map(({ scopeKey }) => scopeKey),
      replayedAttempts.map(({ scopeKey }) => scopeKey),
    )) throw conflict(ERROR_MESSAGES.IdempotencyKeyReused);
    if (request.scopeKeys && replayedAttempts.length === 0) {
      assertRetryableScopes(request.scopeKeys, priorAttempts, scopedTargets.map(({ scopeKey }) => scopeKey));
    }
    const missingTargets = scopedTargets.filter((target) =>
      !replayedAttempts.some((attempt) => attempt.scopeKey === target.scopeKey));
    if (missingTargets.length === 0) {
      const replayedJobs = await Promise.all(replayedAttempts.map((attempt) =>
        repositories.deletionJobs.findByAttemptId(context.organizationId, attempt.id)));
      return {
        deletionId: deletion.id,
        status: deletion.status,
        attempts: replayedAttempts,
        jobIds: replayedJobs.flatMap((job) => job ? [job.id] : []),
        replayed: true,
      };
    }

    const createdAt = dependencies.clock.now().toISOString();
    const queued = await enqueueTargets(
      context.organizationId,
      deletion.id,
      missingTargets,
      priorAttempts,
      request.idempotencyKey,
      createdAt,
      dependencies.ids,
      repositories,
    );
    const status = DeletionStatus.Requested;
    await repositories.deletions.update({ ...deletion, status, completedAt: null });
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.DeletionQueued,
      actorId: context.actorId,
      subjectId: deletion.id,
      requestId: context.requestId,
      occurredAt: createdAt,
    });
    return {
      deletionId: deletion.id,
      status,
      attempts: [...replayedAttempts, ...queued.attempts],
      jobIds: queued.jobIds,
      replayed: false,
    };
  });
  await dependencies.publisher.publish(result.jobIds.map((jobId) => ({
    organizationId: context.organizationId,
    jobId,
  })));
  return result;
}

async function enqueueTargets(
  organizationId: string,
  deletionId: string,
  targets: readonly { scopeKey: string; artifactId: string | null; artifact: Artifact }[],
  priorAttempts: readonly DeletionAttempt[],
  executionKey: string,
  createdAt: string,
  ids: IdGenerator,
  repositories: DeletionExecutionRepositories,
): Promise<{ attempts: DeletionAttempt[]; jobIds: string[] }> {
  const attempts: DeletionAttempt[] = [];
  const jobIds: string[] = [];
  for (const target of targets) {
    const connector = await repositories.connectors.findById(organizationId, target.artifact.connectorId);
    if (!connector) throw notFound("Connector");
    const attemptNumber = priorAttempts.filter((attempt) => attempt.scopeKey === target.scopeKey).length + 1;
    const attemptId = ids.next();
    const attempt: DeletionAttempt = {
      id: attemptId,
      organizationId,
      deletionId,
      executionKey,
      scopeKey: target.scopeKey,
      connectorId: connector.id,
      artifactId: target.artifactId,
      attemptNumber,
      operation: DeletionOperation.Delete,
      result: DeletionAttemptResult.Pending,
      errorClass: null,
      retryState: RetryState.Scheduled,
      startedAt: null,
      completedAt: null,
    };
    attempts.push(attempt);
    await repositories.deletionAttempts.insert(attempt);
    const jobId = ids.next();
    jobIds.push(jobId);
    await repositories.deletionJobs.insert({
      id: jobId,
      organizationId,
      deletionId,
      attemptId,
      executionKey,
      attemptNumber,
      claimCount: 0,
      connectorId: connector.id,
      artifact: target.artifact,
      status: DeletionJobStatus.Pending,
      createdAt,
      startedAt: null,
      completedAt: null,
    });
  }
  return { attempts, jobIds };
}

function buildTargets(
  scopeIds: readonly string[],
  source: Source,
  artifacts: readonly Artifact[],
): { scopeKey: string; artifactId: string | null; artifact: Artifact }[] {
  const artifactsById = new Map(artifacts.map((artifact) => [artifact.id, artifact]));
  return scopeIds.map((scopeId) => {
    if (scopeId === source.id) {
      return {
        scopeKey: `${DeletionScopeKind.Source}:${source.id}`,
        artifactId: null,
        artifact: {
          id: source.id,
          organizationId: source.organizationId,
          projectId: source.projectId,
          sourceId: source.id,
          parentArtifactIds: [],
          connectorId: source.connectorId,
          kind: ArtifactKind.SourceDocument,
          locator: source.externalRef,
          createdAt: source.createdAt,
        },
      };
    }
    const artifact = artifactsById.get(scopeId);
    if (!artifact) throw notFound("Scoped artifact");
    return { scopeKey: `${DeletionScopeKind.Artifact}:${artifact.id}`, artifactId: artifact.id, artifact };
  });
}
