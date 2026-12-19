import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { ResurrectionRepositories } from "../../../interfaces";
import type { ResurrectionEvent } from "../../../models";
import type { TenantContext } from "../../../types";
import { listResurrectionEventsSchema, parseInput } from "../../../validators";

export async function listResurrectionEventsQuery(
  context: TenantContext,
  input: unknown,
  repositories: ResurrectionRepositories,
): Promise<{ items: ResurrectionEvent[]; total: number; limit: number; offset: number }> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ResurrectionRead)) throw forbidden();
  const request = parseInput(listResurrectionEventsSchema, input);
  const project = await repositories.projects.findById(context.organizationId, request.projectId);
  if (!project) throw notFound("Project");
  return repositories.resurrectionEvents.list(context.organizationId, {
    limit: request.limit,
    offset: request.offset,
  }, { projectId: project.id });
}
