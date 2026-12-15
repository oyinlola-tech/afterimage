import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { DeletionRepositories } from "../../../interfaces";
import type { Deletion } from "../../../models";
import type { TenantContext } from "../../../types";

export async function getDeletionQuery(
  context: TenantContext,
  deletionId: string,
  repositories: Pick<DeletionRepositories, "deletions">,
): Promise<Deletion> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRead)) throw forbidden();
  const deletion = await repositories.deletions.findById(context.organizationId, deletionId);
  if (!deletion) throw notFound("Deletion request");
  return deletion;
}
