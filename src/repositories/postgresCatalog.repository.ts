import { and, asc, count, eq, isNull, type SQL } from "drizzle-orm";
import { MembershipStatus } from "@afterimage/contracts";
import { roleSchema } from "@afterimage/contracts";
import { withTenantTransaction, type PostgresDatabase, type PostgresTransaction } from "../databases";
import type {
  DeletionUnitOfWork,
  DeletionExecutionUnitOfWork,
  MembershipRepository,
  CatalogRepositories,
  CatalogUnitOfWork,
  ResurrectionRepositories,
  ResurrectionUnitOfWork,
  ReceiptUnitOfWork,
} from "../interfaces";
import type { Membership, Source } from "../models";
import type { PageRequest } from "../types";
import { createPostgresProjectRepository } from "./postgresProject.repository";
import { createPostgresConnectorRepository } from "./postgresConnector.repository";
import { createPostgresArtifactRepository } from "./postgresArtifact.repository";
import { createPostgresDeletionRepositories } from "./postgresDeletion.repository";
import { createPostgresResurrectionRepository } from "./postgresResurrection.repository";
import { createPostgresAuditRepository } from "./postgresAudit.repository";
import { createPostgresReceiptUnitOfWork } from "./postgresReceipt.repository";
import { createPostgresDeletionAttemptRepository } from "./postgresDeletionAttempt.repository";
import { createPostgresDeletionJobRepository } from "./postgresDeletionJob.repository";
import { findPostgresUser } from "./postgresIdentity.repository";
import { deletionRequests, organizationMembers, sources, users } from "../databases/schema";
import { notFound } from "../errors";

export function createPostgresCatalogPorts(database: PostgresDatabase): {
  memberships: MembershipRepository;
  unitOfWork: CatalogUnitOfWork;
  deletionUnitOfWork: DeletionUnitOfWork;
  deletionExecutionUnitOfWork: DeletionExecutionUnitOfWork;
  resurrectionUnitOfWork: ResurrectionUnitOfWork;
  receiptUnitOfWork: ReceiptUnitOfWork;
} {
  return {
    memberships: createMembershipRepository(database),
    unitOfWork: {
      transaction<T>(organizationId: string, work: (repositories: CatalogRepositories) => Promise<T>) {
        return withTenantTransaction(database, organizationId, (transaction) =>
          work(createPostgresSourceRepositories(transaction)));
      },
    },
    deletionUnitOfWork: {
      transaction<T>(organizationId, work) {
        return withTenantTransaction(database, organizationId, (transaction) => {
          const catalogRepositories = createPostgresSourceRepositories(transaction);
          return work({
            projects: catalogRepositories.projects,
            sources: catalogRepositories.sources,
            artifacts: catalogRepositories.artifacts,
            auditEvents: catalogRepositories.auditEvents,
            ...createPostgresDeletionRepositories(transaction),
          });
        });
      },
    },
    deletionExecutionUnitOfWork: {
      transaction<T>(organizationId, work) {
        return withTenantTransaction(database, organizationId, (transaction) => {
          const deletionRepositories = createPostgresDeletionRepositories(transaction);
          const catalogRepositories = createPostgresSourceRepositories(transaction);
          return work({
            async lockDeletion(tenantId, deletionId) {
              await transaction.select({ id: deletionRequests.id }).from(deletionRequests).where(and(
                eq(deletionRequests.organizationId, tenantId),
                eq(deletionRequests.id, deletionId),
              )).for("update");
            },
            deletions: deletionRepositories.deletions,
            sources: catalogRepositories.sources,
            artifacts: createPostgresArtifactRepository(transaction),
            connectors: createPostgresConnectorRepository(transaction),
            deletionAttempts: createPostgresDeletionAttemptRepository(transaction),
            deletionJobs: createPostgresDeletionJobRepository(transaction),
            auditEvents: catalogRepositories.auditEvents,
          });
        });
      },
    },
    resurrectionUnitOfWork: {
      transaction<T>(organizationId: string, work: (repositories: ResurrectionRepositories) => Promise<T>) {
        return withTenantTransaction(database, organizationId, (transaction) => {
          const catalogRepositories = createPostgresSourceRepositories(transaction);
          return work({
            projects: createPostgresProjectRepository(transaction),
            tombstones: createPostgresDeletionRepositories(transaction).tombstones,
            resurrectionEvents: createPostgresResurrectionRepository(transaction),
            auditEvents: catalogRepositories.auditEvents,
          });
        });
      },
    },
    receiptUnitOfWork: createPostgresReceiptUnitOfWork(database),
  };
}

function createMembershipRepository(database: PostgresDatabase): MembershipRepository {
  return {
    async upsert(membership) {
      await withTenantTransaction(database, membership.organizationId, async (transaction) => {
        const user = await findPostgresUser(transaction, membership.userId);
        if (!user) throw notFound("User identity");
        await transaction.insert(organizationMembers).values({
          organizationId: membership.organizationId,
          userId: user.id,
          role: membership.role,
          createdAt: new Date(membership.createdAt),
        }).onConflictDoUpdate({
          target: [organizationMembers.organizationId, organizationMembers.userId],
          set: { role: membership.role, status: MembershipStatus.Active },
        });
      });
    },
    async find(organizationId, userId) {
      return withTenantTransaction(database, organizationId, async (transaction) => {
        const rows = await transaction.select({
          organizationId: organizationMembers.organizationId,
          userId: users.identitySubject,
          role: organizationMembers.role,
          createdAt: organizationMembers.createdAt,
        }).from(organizationMembers)
          .innerJoin(users, eq(organizationMembers.userId, users.id))
          .where(and(
            eq(organizationMembers.organizationId, organizationId),
            eq(organizationMembers.status, MembershipStatus.Active),
            eq(users.identitySubject, userId),
          )).limit(1);
        return rows[0] ? mapMembership(rows[0]) : null;
      });
    },
    async listByOrganization(organizationId) {
      return withTenantTransaction(database, organizationId, async (transaction) => {
        const rows = await transaction.select({
          organizationId: organizationMembers.organizationId,
          userId: users.identitySubject,
          role: organizationMembers.role,
          createdAt: organizationMembers.createdAt,
        }).from(organizationMembers)
          .innerJoin(users, eq(organizationMembers.userId, users.id))
          .where(and(
            eq(organizationMembers.organizationId, organizationId),
            eq(organizationMembers.status, MembershipStatus.Active),
          ))
          .orderBy(asc(organizationMembers.createdAt));
        return rows.map(mapMembership);
      });
    },
  };
}

export function createPostgresSourceRepositories(transaction: PostgresTransaction): CatalogRepositories {
  const deletionRepositories = createPostgresDeletionRepositories(transaction);
  return {
    projects: createPostgresProjectRepository(transaction),
    connectors: createPostgresConnectorRepository(transaction),
    artifacts: createPostgresArtifactRepository(transaction),
    tombstones: deletionRepositories.tombstones,
    resurrectionEvents: createPostgresResurrectionRepository(transaction),
    sources: {
      async findAll(organizationId, filter) {
        const rows = await transaction.select().from(sources)
          .where(and(...sourceConditions(organizationId, filter)));
        return rows.map(mapSource);
      },
      async list(organizationId, page: PageRequest, filter) {
        const conditions = sourceConditions(organizationId, filter);
        const where = and(...conditions);
        const [rows, [summary]] = await Promise.all([
          transaction.select().from(sources).where(where)
            .orderBy(asc(sources.createdAt), asc(sources.id)).limit(page.limit).offset(page.offset),
          transaction.select({ total: count() }).from(sources).where(where),
        ]);
        return {
          items: rows.map(mapSource),
          total: summary?.total ?? 0,
          limit: page.limit,
          offset: page.offset,
        };
      },
      async insert(source) {
        await transaction.insert(sources).values({
          id: source.id,
          organizationId: source.organizationId,
          projectId: source.projectId,
          connectorId: source.connectorId,
          externalId: source.externalRef,
          name: source.name,
          contentHash: source.fingerprintDigest,
          legalHold: source.legalHold,
          deletedAt: source.deletedAt ? new Date(source.deletedAt) : null,
          createdAt: new Date(source.createdAt),
        });
      },
    },
    auditEvents: createPostgresAuditRepository(transaction),
  };
}

function sourceConditions(organizationId: string, filter?: Partial<Source>): SQL[] {
  const conditions: SQL[] = [eq(sources.organizationId, organizationId)];
  if (filter?.id) conditions.push(eq(sources.id, filter.id));
  if (filter?.projectId) conditions.push(eq(sources.projectId, filter.projectId));
  if (filter?.connectorId) conditions.push(eq(sources.connectorId, filter.connectorId));
  if (filter?.name) conditions.push(eq(sources.name, filter.name));
  if (filter?.externalRef) conditions.push(eq(sources.externalId, filter.externalRef));
  if (filter?.fingerprintDigest) conditions.push(eq(sources.contentHash, filter.fingerprintDigest));
  if (filter?.legalHold !== undefined) conditions.push(eq(sources.legalHold, filter.legalHold));
  if (filter?.deletedAt === null) conditions.push(isNull(sources.deletedAt));
  else if (filter?.deletedAt) conditions.push(eq(sources.deletedAt, new Date(filter.deletedAt)));
  if (filter?.createdAt) conditions.push(eq(sources.createdAt, new Date(filter.createdAt)));
  return conditions;
}

function mapMembership(row: {
  organizationId: string;
  userId: string;
  role: string;
  createdAt: Date;
}): Membership {
  return {
    organizationId: row.organizationId,
    userId: row.userId,
    role: roleSchema.parse(row.role),
    createdAt: row.createdAt.toISOString(),
  };
}

function mapSource(row: typeof sources.$inferSelect): Source {
  return {
    id: row.id,
    organizationId: row.organizationId,
    projectId: row.projectId,
    connectorId: row.connectorId,
    name: row.name,
    externalRef: row.externalId,
    fingerprintDigest: row.contentHash,
    legalHold: row.legalHold,
    deletedAt: row.deletedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}
