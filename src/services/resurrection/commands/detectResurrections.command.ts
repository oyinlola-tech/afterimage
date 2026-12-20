import { findResurrections } from "../../../../packages/engine/src";
import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission, ResurrectionDisposition } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Clock, IdGenerator, ResurrectionUnitOfWork } from "../../../interfaces";
import type { ResurrectionEvent } from "../../../models";
import type { TenantContext } from "../../../types";
import { checkResurrectionSchema, parseInput } from "../../../validators";

type Dependencies = { unitOfWork: ResurrectionUnitOfWork; ids: IdGenerator; clock: Clock };

export async function detectResurrectionsCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<ResurrectionEvent[]> {
  const request = parseInput(checkResurrectionSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ResurrectionCheck)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const project = await repositories.projects.findById(context.organizationId, request.projectId);
    if (!project) throw notFound("Project");
    const tombstones = await repositories.tombstones.findAll(context.organizationId, {
      projectId: project.id,
    });
    const matches = findResurrections(
      tombstones.map(({ fingerprintDigest, sourceId, deletionId }) => ({
        fingerprintDigest,
        sourceId,
        deletionId,
      })),
      request.fingerprintDigests.map((fingerprintDigest) => fingerprintDigest.toLowerCase()),
    );
    const tombstoneByMatch = new Map(tombstones.map((item) => [matchKey(item.fingerprintDigest.toLowerCase(), item.sourceId), item]));
    const detectedAt = dependencies.clock.now().toISOString();
    const events = matches.flatMap((match): ResurrectionEvent[] => {
      const tombstone = tombstoneByMatch.get(matchKey(match.fingerprintDigest, match.sourceId));
      if (!tombstone) return [];
      return [{
        id: dependencies.ids.next(),
        organizationId: context.organizationId,
        projectId: project.id,
        sourceId: tombstone.sourceId,
        tombstoneId: tombstone.id,
        fingerprintDigest: match.fingerprintDigest,
        disposition: ResurrectionDisposition.Detected,
        detectedAt,
        resolution: null,
        resolvedAt: null,
      }];
    });
    for (const event of events) {
      await repositories.resurrectionEvents.insert(event);
      await repositories.auditEvents.insert({
        id: dependencies.ids.next(),
        organizationId: context.organizationId,
        action: AuditAction.ResurrectionDetected,
        actorId: context.actorId,
        subjectId: event.id,
        requestId: context.requestId,
        occurredAt: detectedAt,
      });
    }
    return events;
  });
}

function matchKey(fingerprint: string, sourceId: string): string {
  return `${fingerprint}:${sourceId}`;
}

