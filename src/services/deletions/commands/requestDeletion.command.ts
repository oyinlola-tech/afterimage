import { getDeletionScopeBlockReason, getDescendantIds } from "../../../../packages/engine/src";
import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, DeletionScopeBlockReason, DeletionStatus, Permission } from "../../../enums";
import { conflict, ERROR_MESSAGES, forbidden, legalHold, notFound } from "../../../errors";
import type { Clock, DeletionUnitOfWork, IdGenerator } from "../../../interfaces";
import type { Deletion, Tombstone } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, requestDeletionSchema } from "../../../validators";

type Dependencies = { unitOfWork: DeletionUnitOfWork; ids: IdGenerator; clock: Clock };

export type DeletionRequestResult = { deletion: Deletion; replayed: boolean };

export async function requestDeletionCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<DeletionRequestResult> {
  const request = parseInput(requestDeletionSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRequest)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const existing = (await repositories.deletions.findAll(context.organizationId, {
      idempotencyKey: request.idempotencyKey,
    }))[0];
    if (existing) {
      if (existing.sourceId !== request.sourceId || existing.reason !== request.reason) {
        throw conflict(ERROR_MESSAGES.IdempotencyKeyReused);
      }
      return { deletion: existing, replayed: true };
    }

    const sourceBeforeLock = await repositories.sources.findById(context.organizationId, request.sourceId);
    if (!sourceBeforeLock) throw notFound("Source");
    const projectLocked = await repositories.projects.lockForUpdate(context.organizationId, sourceBeforeLock.projectId);
    if (!projectLocked) {
      throw notFound("Project");
    }
    const concurrentRequest = (await repositories.deletions.findAll(context.organizationId, {
      idempotencyKey: request.idempotencyKey,
    }))[0];
    if (concurrentRequest) {
      if (concurrentRequest.sourceId !== request.sourceId || concurrentRequest.reason !== request.reason) {
        throw conflict(ERROR_MESSAGES.IdempotencyKeyReused);
      }
      return { deletion: concurrentRequest, replayed: true };
    }
    const source = await repositories.sources.findById(context.organizationId, request.sourceId);
    if (!source) throw notFound("Source");
    const priorTombstone = (await repositories.tombstones.findAll(context.organizationId, {
      sourceId: source.id,
    }))[0];
    const blockReason = getDeletionScopeBlockReason(source, Boolean(priorTombstone));
    if (blockReason === DeletionScopeBlockReason.LegalHold) throw legalHold();
    if (blockReason === DeletionScopeBlockReason.AlreadyDeleted) {
      throw conflict(ERROR_MESSAGES.SourceAlreadyDeleted);
    }
    if (blockReason === DeletionScopeBlockReason.TombstoneExists) {
      throw conflict(ERROR_MESSAGES.TombstoneAlreadyExists);
    }

    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: source.projectId,
    });
    const descendantIds = getDescendantIds(
      artifacts.map(({ id, parentArtifactIds }) => ({ id, parentIds: parentArtifactIds })),
      source.id,
    );
    const requestedAt = dependencies.clock.now().toISOString();
    const deletion: Deletion = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      projectId: source.projectId,
      sourceId: source.id,
      status: DeletionStatus.Requested,
      reason: request.reason,
      idempotencyKey: request.idempotencyKey,
      requestedBy: context.actorId,
      artifactIds: [source.id, ...descendantIds],
      checks: [],
      requestedAt,
      completedAt: null,
    };
    const tombstone: Tombstone = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      projectId: source.projectId,
      sourceId: source.id,
      deletionId: deletion.id,
      fingerprintDigest: source.fingerprintDigest,
      createdAt: requestedAt,
    };
    await repositories.deletions.insert(deletion);
    await repositories.tombstones.insert(tombstone);
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.DeletionRequested,
      actorId: context.actorId,
      subjectId: deletion.id,
      requestId: context.requestId,
      occurredAt: requestedAt,
    });
    return { deletion, replayed: false };
  });
}
