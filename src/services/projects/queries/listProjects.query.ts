import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden } from "../../../errors";
import type { CatalogUnitOfWork } from "../../../interfaces";
import type { Project } from "../../../models";
import type { Page, TenantContext } from "../../../types";
import { parseInput, listProjectsSchema } from "../../../validators";

type Dependencies = { unitOfWork: CatalogUnitOfWork };

export async function listProjectsQuery(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Page<Project>> {
  const request = parseInput(listProjectsSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ProjectRead)) throw forbidden();
  return dependencies.unitOfWork.transaction(context.organizationId, ({ projects }) =>
    projects.list(context.organizationId, { limit: request.limit, offset: request.offset }));
}
