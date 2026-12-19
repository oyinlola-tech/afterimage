import type { OrganizationUnitOfWork } from "../../../interfaces";
import type { Actor } from "../../../types";

export function listOrganizationsQuery(
  actor: Actor,
  organizationUnitOfWork: OrganizationUnitOfWork,
) {
  return organizationUnitOfWork.listForUser(actor.userId);
}
