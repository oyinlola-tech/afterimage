import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { CatalogUnitOfWork } from "../../../interfaces";
import type { Connector } from "../../../models";
import type { Page, TenantContext } from "../../../types";
import { listConnectorsSchema, parseInput } from "../../../validators";

type Dependencies = { unitOfWork: CatalogUnitOfWork };

export async function listConnectorsQuery(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Page<Connector>> {
  const request = parseInput(listConnectorsSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ConnectorRead)) throw forbidden();
  return dependencies.unitOfWork.transaction(context.organizationId, async ({ projects, connectors }) => {
    const project = await projects.findById(context.organizationId, request.projectId);
    if (!project) throw notFound("Project");
    return connectors.list(context.organizationId, {
      limit: request.limit,
      offset: request.offset,
    }, { projectId: project.id });
  });
}
