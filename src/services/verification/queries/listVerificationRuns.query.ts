import { listVerificationRunsSchema } from "@afterimage/contracts";
import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { ProjectRepository, TenantRepository } from "../../../interfaces";
import type { VerificationRun } from "../../../models";
import type { Page, TenantContext } from "../../../types";
import { parseInput } from "../../../validators";

export async function listVerificationRunsQuery(
  context: TenantContext,
  input: unknown,
  repositories: {
    projects: Pick<ProjectRepository, "findById">;
    verificationRuns: Pick<TenantRepository<VerificationRun>, "list">;
  },
): Promise<Page<VerificationRun>> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRead)) throw forbidden();
  const request = parseInput(listVerificationRunsSchema, input);
  const project = await repositories.projects.findById(context.organizationId, request.projectId);
  if (!project) throw notFound("Project");
  return repositories.verificationRuns.list(context.organizationId, {
    limit: request.limit,
    offset: request.offset,
  }, { projectId: project.id });
}
