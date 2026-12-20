import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { conflict, ERROR_MESSAGES, forbidden, notFound } from "../../../errors";
import type { Clock, IdGenerator, ResurrectionUnitOfWork } from "../../../interfaces";
import type { TenantContext } from "../../../types";
import { parseInput, resolveResurrectionSchema } from "../../../validators";

type Dependencies = { unitOfWork: ResurrectionUnitOfWork; ids: IdGenerator; clock: Clock };

export async function resolveResurrectionCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
) {
  const request = parseInput(resolveResurrectionSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ResurrectionResolve)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const event = await repositories.resurrectionEvents.findById(context.organizationId, request.eventId);
    if (!event) throw notFound("Resurrection event");
    if (event.resolution) throw conflict(ERROR_MESSAGES.ResurrectionAlreadyResolved);
    const resolved = {
      ...event,
      resolution: request.resolution,
      resolvedAt: dependencies.clock.now().toISOString(),
    };
    await repositories.resurrectionEvents.update(resolved);
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.ResurrectionResolved,
      actorId: context.actorId,
      subjectId: event.id,
      requestId: context.requestId,
      occurredAt: resolved.resolvedAt,
    });
    return resolved;
  });
}
