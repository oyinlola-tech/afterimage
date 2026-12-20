import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { CatalogUnitOfWork } from "../../../interfaces";
import type { TenantContext } from "../../../types";
import { getProjectSchema, parseInput } from "../../../validators";

export async function getProjectQuery(context: TenantContext, input: unknown, unitOfWork: CatalogUnitOfWork) {
  const request = parseInput(getProjectSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ProjectRead)) throw forbidden();
  const project = await unitOfWork.transaction(context.organizationId, ({ projects }) =>
    projects.findById(context.organizationId, request.projectId));
  if (!project) throw notFound("Project");
  return project;
}
