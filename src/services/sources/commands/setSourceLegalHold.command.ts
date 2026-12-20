import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Clock, IdGenerator, CatalogUnitOfWork } from "../../../interfaces";
import type { Source } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, setLegalHoldSchema } from "../../../validators";

type Dependencies = { unitOfWork: CatalogUnitOfWork; ids: IdGenerator; clock: Clock };

export async function setSourceLegalHoldCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Source> {
  const request = parseInput(setLegalHoldSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.SourceHoldManage)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const source = await repositories.sources.findById(context.organizationId, request.sourceId);
    if (!source) throw notFound("Source");
    const projectLocked = await repositories.projects.lockForUpdate(context.organizationId, source.projectId);
    if (!projectLocked) throw notFound("Project");

    const current = await repositories.sources.findById(context.organizationId, source.id);
    if (!current) throw notFound("Source");
    if (current.legalHold === request.held) return current;

    const changedAt = dependencies.clock.now().toISOString();
    const updated = { ...current, legalHold: request.held };
    await repositories.sources.update(updated);
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: request.held ? AuditAction.SourceLegalHoldEnabled : AuditAction.SourceLegalHoldReleased,
      actorId: context.actorId,
      subjectId: current.id,
      requestId: context.requestId,
      occurredAt: changedAt,
    });
    return updated;
  });
}
