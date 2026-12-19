import type { MemoryDatabase } from "../databases";
import type { OrganizationUnitOfWork } from "../interfaces";

export function createMemoryOrganizationUnitOfWork(database: MemoryDatabase): OrganizationUnitOfWork {
  return {
    async create(organization, membership, auditEvent) {
      database.organizations.set(organization.id, structuredClone(organization));
      const memberKey = `${membership.organizationId}:${membership.userId}`;
      database.memberships.set(memberKey, structuredClone(membership));
      database.auditEvents.set(auditEvent.id, structuredClone(auditEvent));
    },
    async listForUser(identitySubject) {
      return [...database.memberships.values()]
        .filter((membership) => membership.userId === identitySubject)
        .flatMap((membership) => {
          const organization = database.organizations.get(membership.organizationId);
          return organization ? [{ organization: structuredClone(organization), role: membership.role }] : [];
        });
    },
  };
}
