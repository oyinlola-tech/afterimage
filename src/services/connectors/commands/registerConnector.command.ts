import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Clock, IdGenerator, CatalogUnitOfWork } from "../../../interfaces";
import type { Connector } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, registerConnectorSchema } from "../../../validators";

type Dependencies = { unitOfWork: CatalogUnitOfWork; ids: IdGenerator; clock: Clock };

export async function registerConnectorCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Connector> {
  const request = parseInput(registerConnectorSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ConnectorManage)) throw forbidden();
  return dependencies.unitOfWork.transaction(context.organizationId, async ({ projects, connectors, auditEvents }) => {
    const project = await projects.findById(context.organizationId, request.projectId);
    if (!project) throw notFound("Project");
    const connector: Connector = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      projectId: project.id,
      name: request.name,
      systemKind: request.systemKind,
      endpointRef: request.endpointRef,
      capabilities: request.capabilities,
      createdAt: dependencies.clock.now().toISOString(),
    };
    await connectors.insert(connector);
    await auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.ConnectorRegistered,
      actorId: context.actorId,
      subjectId: connector.id,
      requestId: context.requestId,
      occurredAt: connector.createdAt,
    });
    return connector;
  });
}
