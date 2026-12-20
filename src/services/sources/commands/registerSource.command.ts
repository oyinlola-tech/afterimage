import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission, ResurrectionDisposition } from "../../../enums";
import { conflict, ERROR_MESSAGES, forbidden, notFound } from "../../../errors";
import type { Clock, IdGenerator, CatalogUnitOfWork } from "../../../interfaces";
import type { Source } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, registerSourceSchema } from "../../../validators";

type Dependencies = {
  unitOfWork: CatalogUnitOfWork;
  ids: IdGenerator;
  clock: Clock;
};

export async function registerSourceCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Source> {
  const request = parseInput(registerSourceSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.SourceManage)) throw forbidden();

  const result = await dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const project = await repositories.projects.findById(context.organizationId, request.projectId);
    if (!project) throw notFound("Project");
    const projectLocked = await repositories.projects.lockForUpdate(context.organizationId, project.id);
    if (!projectLocked) throw notFound("Project");
    const connector = await repositories.connectors.findById(context.organizationId, request.connectorId);
    if (!connector || connector.projectId !== project.id) throw notFound("Connector");

    const fingerprintDigest = request.fingerprintDigest.toLowerCase();
    const matchingTombstones = (await repositories.tombstones.findAll(context.organizationId, {
      projectId: project.id,
    })).filter((tombstone) => tombstone.fingerprintDigest.toLowerCase() === fingerprintDigest);
    if (matchingTombstones.length) {
      const detectedAt = dependencies.clock.now().toISOString();
      for (const tombstone of matchingTombstones) {
        const eventId = dependencies.ids.next();
        await repositories.resurrectionEvents.insert({
          id: eventId,
          organizationId: context.organizationId,
          projectId: project.id,
          sourceId: tombstone.sourceId,
          tombstoneId: tombstone.id,
          fingerprintDigest,
          disposition: ResurrectionDisposition.Detected,
          detectedAt,
          resolution: null,
          resolvedAt: null,
        });
        await repositories.auditEvents.insert({
          id: dependencies.ids.next(),
          organizationId: context.organizationId,
          action: AuditAction.ResurrectionDetected,
          actorId: context.actorId,
          subjectId: eventId,
          requestId: context.requestId,
          occurredAt: detectedAt,
        });
      }
      return { blockedByTombstone: true as const };
    }

    const existing = (await repositories.sources.findAll(context.organizationId, {
      projectId: project.id,
      connectorId: connector.id,
      externalRef: request.externalRef,
    }))[0];
    if (existing) throw conflict(ERROR_MESSAGES.SourceAlreadyRegistered);

    const createdAt = dependencies.clock.now().toISOString();
    const source: Source = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      projectId: project.id,
      connectorId: connector.id,
      name: request.name,
      externalRef: request.externalRef,
      fingerprintDigest,
      legalHold: false,
      deletedAt: null,
      createdAt,
    };
    await repositories.sources.insert(source);
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.SourceRegistered,
      actorId: context.actorId,
      subjectId: source.id,
      requestId: context.requestId,
      occurredAt: createdAt,
    });
    return { source };
  });
  if ("blockedByTombstone" in result) throw conflict(ERROR_MESSAGES.ResurrectionBlocked);
  return result.source;
}
