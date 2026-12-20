import { restoreMemoryDatabase, snapshotMemoryDatabase, type MemoryDatabase } from "../databases";
import type { Filter, Repositories, UnitOfWork } from "../interfaces";
import type { AuditEvent, Deletion, Membership, Tombstone, VerificationRun } from "../models";
import { createMemoryTenantRepository } from "./memoryTenant.repository";
import { createMemoryDeletionJobRepository } from "./memoryDeletionJob.repository";
import type { Page, PageRequest } from "../types";
import { conflict, ERROR_MESSAGES } from "../errors";

const membershipKey = (organizationId: string, userId: string) => `${organizationId}:${userId}`;

export function createMemoryRepositories(database: MemoryDatabase): Repositories {
  return {
    controlledVectors: {
      async insert(organizationId, projectId, connectorId, locator, embedding) {
        const key = JSON.stringify([organizationId, projectId, connectorId, locator]);
        if (database.controlledVectors.has(key)) throw conflict(ERROR_MESSAGES.ControlledVectorExists);
        database.controlledVectors.set(key, [...embedding]);
      },
    },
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
    projects: createMemoryProjectRepository(database.projects),
    sources: createMemoryTenantRepository(database.sources, "Source"),
    connectors: createMemoryTenantRepository(database.connectors, "Connector"),
    artifacts: createMemoryTenantRepository(database.artifacts, "Artifact"),
    deletions: createMemoryDeletionRepository(database.deletions),
    deletionAttempts: createMemoryTenantRepository(database.deletionAttempts, "Deletion attempt"),
    deletionJobs: createMemoryDeletionJobRepository(database.deletionJobs),
    tombstones: createMemoryTombstoneRepository(database.tombstones),
    verificationRuns: createMemoryVerificationRepository(database.verificationRuns),
    resurrectionEvents: createMemoryTenantRepository(database.resurrectionEvents, "Resurrection event"),
    receipts: createMemoryTenantRepository(database.receipts, "Receipt"),
    auditEvents: createMemoryAuditRepository(database.auditEvents),
  };
}

function createMemoryProjectRepository(table: MemoryDatabase["projects"]) {
  const repository = createMemoryTenantRepository(table, "Project");
  return {
    ...repository,
    async lockForUpdate(organizationId: string, projectId: string): Promise<boolean> {
      const project = await repository.findById(organizationId, projectId);
      return project !== null;
    },
  };
}

function createMemoryDeletionRepository(table: Map<string, Deletion>) {
  const repository = createMemoryTenantRepository(table, "Deletion");
  return {
    ...repository,
    async list(organizationId: string, page: PageRequest, filter?: Filter<Deletion>): Promise<Page<Deletion>> {
      const deletions = await repository.findAll(organizationId, filter);
      deletions.sort((left, right) =>
        right.requestedAt.localeCompare(left.requestedAt) || right.id.localeCompare(left.id));
      return {
        items: deletions.slice(page.offset, page.offset + page.limit),
        total: deletions.length,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

function createMemoryAuditRepository(table: Map<string, AuditEvent>) {
  const repository = createMemoryTenantRepository(table, "Audit event");
  return {
    ...repository,
    async list(organizationId: string, page: PageRequest): Promise<Page<AuditEvent>> {
      const events = await repository.findAll(organizationId);
      events.sort((left, right) =>
        right.occurredAt.localeCompare(left.occurredAt) || right.id.localeCompare(left.id));
      return {
        items: events.slice(page.offset, page.offset + page.limit),
        total: events.length,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

function createMemoryTombstoneRepository(table: Map<string, Tombstone>) {
  const repository = createMemoryTenantRepository(table, "Tombstone");
  return {
    ...repository,
    async list(organizationId: string, page: PageRequest, filter?: Filter<Tombstone>): Promise<Page<Tombstone>> {
      const tombstones = await repository.findAll(organizationId, filter);
      tombstones.sort((left, right) =>
        right.createdAt.localeCompare(left.createdAt) || right.id.localeCompare(left.id));
      return {
        items: tombstones.slice(page.offset, page.offset + page.limit),
        total: tombstones.length,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

function createMemoryVerificationRepository(table: MemoryDatabase["verificationRuns"]) {
  const repository = createMemoryTenantRepository(table, "Verification run");
  return {
    ...repository,
    async list(organizationId: string, page: PageRequest, filter?: Filter<VerificationRun>): Promise<Page<VerificationRun>> {
      const runs = await repository.findAll(organizationId, filter);
      runs.sort((left, right) =>
        right.startedAt.localeCompare(left.startedAt) || right.id.localeCompare(left.id));
      return {
        items: runs.slice(page.offset, page.offset + page.limit),
        total: runs.length,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

export function createMemoryUnitOfWork(database: MemoryDatabase): UnitOfWork {
  const repositories = createMemoryRepositories(database);
  let queue: Promise<unknown> = Promise.resolve();
  return {
    transaction(_organizationId, work) {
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
