import { HEADERS } from "../constants";
import { forbidden } from "../errors";
import type { Authenticator, IdGenerator, MembershipRepository } from "../interfaces";
import { parseInput, tenantIdSchema } from "../validators";
import type { TenantContext } from "../types";
import { authenticateUserMiddleware } from "./authenticateUser.middleware";

type Dependencies = {
  authenticator: Authenticator;
  memberships: MembershipRepository;
  ids: IdGenerator;
};

export async function resolveTenantContextMiddleware(
  headers: Pick<Headers, "get">,
  dependencies: Dependencies,
): Promise<TenantContext> {
  const user = await authenticateUserMiddleware(headers, dependencies.authenticator);
  const organizationId = parseInput(tenantIdSchema, headers.get(HEADERS.tenant));
  const membership = await dependencies.memberships.find(organizationId, user.userId);
  if (!membership) throw forbidden();
  return {
    organizationId: membership.organizationId,
    actorId: user.userId,
    role: membership.role,
    requestId: dependencies.ids.next(),
  };
}
