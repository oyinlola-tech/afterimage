import { restoreMemoryDatabase, snapshotMemoryDatabase, type MemoryDatabase } from "../databases";
import type { Repositories, UnitOfWork } from "../interfaces";
import type { Membership } from "../models";
import { createMemoryTenantRepository } from "./memory-tenant-repository";

export { createMemoryTenantRepository } from "./memory-tenant-repository";

const membershipKey = (organizationId: string, userId: string) => `${organizationId}:${userId}`;

export function createMemoryRepositories(database: MemoryDatabase): Repositories {
  return {
    organizations: {
      async insert(organization) {
        database.organizations.set(organization.id, structuredClone(organization));
      },
      async findById(id) {
        const organization = database.organizations.get(id);
        return organization ? structuredClone(organization) : null;
      },
    },
    memberships: {
      async upsert(membership: Membership) {
        const key = membershipKey(membership.organizationId, membership.userId);
        database.memberships.set(key, structuredClone(membership));
      },
      async find(organizationId, userId) {
        const membership = database.memberships.get(membershipKey(organizationId, userId));
        return membership ? structuredClone(membership) : null;
      },
      async listByOrganization(organizationId) {
        return [...database.memberships.values()]
          .filter((membership) => membership.organizationId === organizationId)
          .map((membership) => structuredClone(membership));
      },
    },
    projects: createMemoryTenantRepository(database.projects, "Project"),
    sources: createMemoryTenantRepository(database.sources, "Source"),
    connectors: createMemoryTenantRepository(database.connectors, "Connector"),
    artifacts: createMemoryTenantRepository(database.artifacts, "Artifact"),
    deletions: createMemoryTenantRepository(database.deletions, "Deletion"),
    tombstones: createMemoryTenantRepository(database.tombstones, "Tombstone"),
    verificationRuns: createMemoryTenantRepository(database.verificationRuns, "Verification run"),
    resurrectionEvents: createMemoryTenantRepository(database.resurrectionEvents, "Resurrection event"),
    receipts: createMemoryTenantRepository(database.receipts, "Receipt"),
    auditEvents: createMemoryTenantRepository(database.auditEvents, "Audit event"),
  };
}

export function createMemoryUnitOfWork(database: MemoryDatabase): UnitOfWork {
  const repositories = createMemoryRepositories(database);
  let queue: Promise<unknown> = Promise.resolve();
  return {
    transaction(work) {
      const next = queue.then(async () => {
        const snapshot = snapshotMemoryDatabase(database);
        try {
          return await work(repositories);
        } catch (error) {
          restoreMemoryDatabase(database, snapshot);
          throw error;
        }
      });
      queue = next.catch(() => undefined);
      return next;
    },
  };
}
