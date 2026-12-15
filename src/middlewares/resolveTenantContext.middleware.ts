import { HEADERS } from "../constants";
import { forbidden, unauthenticated } from "../errors";
import type { Authenticator, IdGenerator, MembershipRepository } from "../interfaces";
import { parseInput, tenantIdSchema } from "../validators";
import type { TenantContext } from "../types";

type Dependencies = {
  authenticator: Authenticator;
  memberships: MembershipRepository;
  ids: IdGenerator;
};

export async function resolveTenantContextMiddleware(
  headers: Pick<Headers, "get">,
  dependencies: Dependencies,
): Promise<TenantContext> {
  const user = await dependencies.authenticator.authenticate(getBearerCredential(headers));
  if (!user) throw unauthenticated();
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

function getBearerCredential(headers: Pick<Headers, "get">): string | null {
  const value = headers.get(HEADERS.authorization);
  if (!value) return null;
  const match = /^Bearer\s+(.+)$/i.exec(value.trim());
  return match?.[1] ?? null;
}
