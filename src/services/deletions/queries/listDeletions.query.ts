import { listDeletionsSchema } from "@afterimage/contracts";
import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden } from "../../../errors";
import type { DeletionUnitOfWork } from "../../../interfaces";
import type { Deletion } from "../../../models";
import type { Page, TenantContext } from "../../../types";
import { parseInput } from "../../../validators";

export function listDeletionsQuery(
  context: TenantContext,
  input: unknown,
  unitOfWork: DeletionUnitOfWork,
): Promise<Page<Deletion>> {
  const request = parseInput(listDeletionsSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRead)) throw forbidden();
  return unitOfWork.transaction(context.organizationId, (repositories) =>
    repositories.deletions.list(
      context.organizationId,
      { limit: request.limit, offset: request.offset },
      { projectId: request.projectId },
    ));
}
