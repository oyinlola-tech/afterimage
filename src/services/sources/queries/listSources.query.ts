import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden } from "../../../errors";
import type { CatalogUnitOfWork } from "../../../interfaces";
import type { Source } from "../../../models";
import type { Page } from "../../../types";
import { parseInput, listSourcesSchema } from "../../../validators";
import type { TenantContext } from "../../../types";

type Dependencies = { unitOfWork: CatalogUnitOfWork };

export async function listSourcesQuery(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Page<Source>> {
  const request = parseInput(listSourcesSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ProjectRead)) throw forbidden();
  return dependencies.unitOfWork.transaction(context.organizationId, (repositories) =>
    repositories.sources.list(context.organizationId, { limit: request.limit, offset: request.offset },
      request.projectId ? { projectId: request.projectId } : undefined));
}
