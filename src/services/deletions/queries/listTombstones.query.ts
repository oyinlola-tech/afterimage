import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden } from "../../../errors";
import type { DeletionUnitOfWork } from "../../../interfaces";
import type { Tombstone } from "../../../models";
import type { Page } from "../../../types";
import { parseInput, listTombstonesSchema } from "../../../validators";
import type { TenantContext } from "../../../types";

export function listTombstonesQuery(
  context: TenantContext,
  input: unknown,
  unitOfWork: DeletionUnitOfWork,
): Promise<Page<Tombstone>> {
  const request = parseInput(listTombstonesSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRead)) throw forbidden();
  return unitOfWork.transaction(context.organizationId, (repositories) =>
    repositories.tombstones.list(
      context.organizationId,
      { limit: request.limit, offset: request.offset },
      { projectId: request.projectId },
    ));
}
