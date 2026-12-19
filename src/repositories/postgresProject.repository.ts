import { and, asc, count, eq } from "drizzle-orm";
import { projects } from "../databases/schema";
import type { PostgresTransaction } from "../databases";
import type { TenantRepository } from "../interfaces";
import type { Project } from "../models";
import type { PageRequest } from "../types";

type ProjectPort = Pick<TenantRepository<Project>, "insert" | "findById" | "list"> & {
  lockForUpdate(organizationId: string, projectId: string): Promise<boolean>;
};

export function createPostgresProjectRepository(transaction: PostgresTransaction): ProjectPort {
  return {
    async insert(project) {
      await transaction.insert(projects).values({
        id: project.id,
        organizationId: project.organizationId,
        name: project.name,
        description: project.description,
        createdAt: new Date(project.createdAt),
      });
    },
    async findById(organizationId, id) {
      const rows = await transaction.select().from(projects).where(and(
        eq(projects.organizationId, organizationId),
        eq(projects.id, id),
      )).limit(1);
      return rows[0] ? mapProject(rows[0]) : null;
    },
    async lockForUpdate(organizationId, id) {
      const rows = await transaction.select({ id: projects.id }).from(projects).where(and(
        eq(projects.organizationId, organizationId),
        eq(projects.id, id),
      )).for("update");
      return rows.length > 0;
    },
    async list(organizationId, page: PageRequest) {
      const where = eq(projects.organizationId, organizationId);
      const [rows, [summary]] = await Promise.all([
        transaction.select().from(projects).where(where)
          .orderBy(asc(projects.createdAt), asc(projects.id)).limit(page.limit).offset(page.offset),
        transaction.select({ total: count() }).from(projects).where(where),
      ]);
      return {
        items: rows.map(mapProject),
        total: summary?.total ?? 0,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}

function mapProject(row: typeof projects.$inferSelect): Project {
  return {
    id: row.id,
    organizationId: row.organizationId,
    name: row.name,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
  };
}
