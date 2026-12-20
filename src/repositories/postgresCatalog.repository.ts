import { and, asc, eq } from "drizzle-orm";
import { MembershipStatus } from "@afterimage/contracts";
import { roleSchema } from "@afterimage/contracts";
import { withTenantTransaction, type PostgresDatabase, type PostgresTransaction } from "../databases";
import type {
  DeletionRepositories,
  DeletionExecutionRepositories,
  DeletionUnitOfWork,
  DeletionExecutionUnitOfWork,
  MembershipRepository,
  CatalogRepositories,
  CatalogUnitOfWork,
  ResurrectionRepositories,
  ResurrectionUnitOfWork,
  ReceiptUnitOfWork,
} from "../interfaces";
import type { Membership } from "../models";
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
import { createPostgresSourceRepository } from "./postgresSource.repository";
import { controlledRetrievalRecords, deletionRequests, organizationMembers, users } from "../databases/schema";
import { conflict, ERROR_MESSAGES, notFound } from "../errors";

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
      transaction<T>(organizationId: string, work: (repositories: DeletionRepositories) => Promise<T>) {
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
      transaction<T>(organizationId: string, work: (repositories: DeletionExecutionRepositories) => Promise<T>) {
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
    controlledVectors: {
      async insert(organizationId, projectId, connectorId, locator, embedding) {
        const inserted = await transaction.insert(controlledRetrievalRecords).values({
          organizationId, projectId, connectorId, locator, embedding,
        }).onConflictDoNothing().returning({ locator: controlledRetrievalRecords.locator });
        if (!inserted.length) throw conflict(ERROR_MESSAGES.ControlledVectorExists);
      },
    },
    projects: createPostgresProjectRepository(transaction),
    connectors: createPostgresConnectorRepository(transaction),
    artifacts: createPostgresArtifactRepository(transaction),
    tombstones: deletionRepositories.tombstones,
    resurrectionEvents: createPostgresResurrectionRepository(transaction),
    sources: createPostgresSourceRepository(transaction),
    auditEvents: createPostgresAuditRepository(transaction),
  };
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
