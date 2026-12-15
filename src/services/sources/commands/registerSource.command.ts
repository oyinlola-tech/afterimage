import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { conflict, forbidden, notFound } from "../../../errors";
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

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const project = await repositories.projects.findById(context.organizationId, request.projectId);
    if (!project) throw notFound("Project");
    const connector = await repositories.connectors.findById(context.organizationId, request.connectorId);
    if (!connector || connector.projectId !== project.id) throw notFound("Connector");

    const existing = (await repositories.sources.findAll(context.organizationId, {
      projectId: project.id,
      connectorId: connector.id,
      externalRef: request.externalRef,
    }))[0];
    if (existing) throw conflict("Source reference is already registered by this connector");

    const createdAt = dependencies.clock.now().toISOString();
    const source: Source = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      projectId: project.id,
      connectorId: connector.id,
      name: request.name,
      externalRef: request.externalRef,
      fingerprintDigest: request.fingerprintDigest,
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
    return source;
  });
}
