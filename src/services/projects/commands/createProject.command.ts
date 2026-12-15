import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { forbidden } from "../../../errors";
import type { Clock, IdGenerator, CatalogUnitOfWork } from "../../../interfaces";
import type { Project } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, createProjectSchema } from "../../../validators";

type Dependencies = { unitOfWork: CatalogUnitOfWork; ids: IdGenerator; clock: Clock };

export async function createProjectCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Project> {
  const request = parseInput(createProjectSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ProjectManage)) throw forbidden();
  const project: Project = {
    id: dependencies.ids.next(),
    organizationId: context.organizationId,
    name: request.name,
    description: request.description,
    createdAt: dependencies.clock.now().toISOString(),
  };
  await dependencies.unitOfWork.transaction(context.organizationId, async ({ projects, auditEvents }) => {
    await projects.insert(project);
    await auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.ProjectCreated,
      actorId: context.actorId,
      subjectId: project.id,
      requestId: context.requestId,
      occurredAt: project.createdAt,
    });
  });
  return project;
}
