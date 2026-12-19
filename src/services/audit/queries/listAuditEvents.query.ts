import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden } from "../../../errors";
import type { CatalogUnitOfWork } from "../../../interfaces";
import type { AuditEvent } from "../../../models";
import type { Page } from "../../../types";
import { parseInput, pageSchema } from "../../../validators";
import type { TenantContext } from "../../../types";

export function listAuditEventsQuery(
  context: TenantContext,
  input: unknown,
  unitOfWork: CatalogUnitOfWork,
): Promise<Page<AuditEvent>> {
  const page = parseInput(pageSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.AuditRead)) throw forbidden();
  return unitOfWork.transaction(context.organizationId, (repositories) =>
    repositories.auditEvents.list(context.organizationId, page));
}
