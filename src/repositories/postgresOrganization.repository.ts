import { and, asc, eq, sql } from "drizzle-orm";
import { MembershipStatus } from "@afterimage/contracts";
import { roleSchema } from "@afterimage/contracts";
import { organizations, organizationMembers, users } from "../databases/schema";
import { withTenantTransaction, type PostgresDatabase } from "../databases";
import { notFound } from "../errors";
import type { OrganizationUnitOfWork } from "../interfaces";
import { createPostgresAuditRepository } from "./postgresAudit.repository";

export function createPostgresOrganizationUnitOfWork(database: PostgresDatabase): OrganizationUnitOfWork {
  return {
    async create(organization, membership, auditEvent) {
      await withTenantTransaction(database, organization.id, async (transaction) => {
        await transaction.insert(organizations).values({
          id: organization.id,
          name: organization.name,
          slug: organizationSlug(organization),
          createdAt: new Date(organization.createdAt),
        });
        await transaction.insert(users).values({ identitySubject: membership.userId })
          .onConflictDoNothing({ target: users.identitySubject });
        const [user] = await transaction.select({ id: users.id }).from(users)
          .where(eq(users.identitySubject, membership.userId)).limit(1);
        if (!user) throw notFound("Authenticated identity");
        await transaction.insert(organizationMembers).values({
          organizationId: organization.id,
          userId: user.id,
          role: membership.role,
          createdAt: new Date(membership.createdAt),
        });
        await createPostgresAuditRepository(transaction).insert(auditEvent);
      });
    },
    async listForUser(identitySubject) {
      const [user] = await database.select({ id: users.id }).from(users)
        .where(eq(users.identitySubject, identitySubject)).limit(1);
      if (!user) return [];
      return database.transaction(async (transaction) => {
        await transaction.execute(sql`select set_config('app.user_id', ${user.id}, true)`);
        const rows = await transaction.select({
          id: organizations.id,
          name: organizations.name,
          createdAt: organizations.createdAt,
          role: organizationMembers.role,
        }).from(organizationMembers)
          .innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
          .where(and(
            eq(organizationMembers.userId, user.id),
            eq(organizationMembers.status, MembershipStatus.Active),
          ))
          .orderBy(asc(organizations.createdAt), asc(organizations.id));
        return rows.map((row) => ({
          organization: { id: row.id, name: row.name, createdAt: row.createdAt.toISOString() },
          role: roleSchema.parse(row.role),
        }));
      });
    },
  };
}

function organizationSlug(organization: { id: string; name: string }): string {
  const base = organization.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 64);
  return `${base || "workspace"}-${organization.id.slice(0, 8)}`;
}
