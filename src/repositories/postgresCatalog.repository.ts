import { and, asc, count, eq, isNull, type SQL } from "drizzle-orm";
import { MembershipStatus } from "../../packages/contracts/src/enums";
import { roleSchema } from "../../packages/contracts/src/schemas";
import { withTenantTransaction, type PostgresDatabase, type PostgresTransaction } from "../databases";
import type {
  DeletionUnitOfWork,
  MembershipRepository,
  CatalogRepositories,
  CatalogUnitOfWork,
} from "../interfaces";
import type { Membership, Source } from "../models";
import type { PageRequest } from "../types";
import { createPostgresProjectRepository } from "./postgresProject.repository";
import { createPostgresConnectorRepository } from "./postgresConnector.repository";
import { createPostgresArtifactRepository } from "./postgresArtifact.repository";
import { createPostgresDeletionRepositories } from "./postgresDeletion.repository";
import { findPostgresUser } from "./postgresIdentity.repository";
import { auditEvents, organizationMembers, sources, users } from "../databases/schema";
import { notFound } from "../errors";

export function createPostgresCatalogPorts(database: PostgresDatabase): {
  memberships: MembershipRepository;
  unitOfWork: CatalogUnitOfWork;
  deletionUnitOfWork: DeletionUnitOfWork;
} {
  return {
    memberships: createMembershipRepository(database),
    unitOfWork: {
      transaction<T>(organizationId: string, work: (repositories: CatalogRepositories) => Promise<T>) {
        return withTenantTransaction(database, organizationId, (transaction) =>
          work(createSourceRepositories(transaction)));
      },
    },
    deletionUnitOfWork: {
      transaction<T>(organizationId, work) {
        return withTenantTransaction(database, organizationId, (transaction) => {
          const catalogRepositories = createSourceRepositories(transaction);
          return work({
            sources: catalogRepositories.sources,
            artifacts: catalogRepositories.artifacts,
            auditEvents: catalogRepositories.auditEvents,
            ...createPostgresDeletionRepositories(transaction),
          });
        });
      },
    },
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

function createSourceRepositories(transaction: PostgresTransaction): CatalogRepositories {
  return {
    projects: createPostgresProjectRepository(transaction),
    connectors: createPostgresConnectorRepository(transaction),
    artifacts: createPostgresArtifactRepository(transaction),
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
    auditEvents: {
      async insert(event) {
        const actor = await findPostgresUser(transaction, event.actorId);
        if (!actor) throw notFound("User identity");
        await transaction.insert(auditEvents).values({
          id: event.id,
          organizationId: event.organizationId,
          actorId: actor.id,
          action: event.action,
          subjectId: event.subjectId,
          requestId: event.requestId,
          occurredAt: new Date(event.occurredAt),
        });
      },
    },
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
