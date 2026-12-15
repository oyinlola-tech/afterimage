import { and, asc, eq } from "drizzle-orm";
import { artifactKindSchema } from "../../packages/contracts/src/schemas";
import { artifacts, lineageEdges } from "../databases/schema";
import type { PostgresTransaction } from "../databases";
import type { TenantRepository } from "../interfaces";
import type { Artifact } from "../models";

type ArtifactPort = Pick<TenantRepository<Artifact>, "insert" | "findAll">;

export function createPostgresArtifactRepository(transaction: PostgresTransaction): ArtifactPort {
  return {
    async insert(artifact) {
      await transaction.insert(artifacts).values({
        id: artifact.id,
        organizationId: artifact.organizationId,
        projectId: artifact.projectId,
        sourceId: artifact.sourceId,
        connectorId: artifact.connectorId,
        kind: artifact.kind,
        locator: artifact.locator,
        createdAt: new Date(artifact.createdAt),
      });
      const edges = artifact.parentArtifactIds.map((parentId) => ({
        organizationId: artifact.organizationId,
        projectId: artifact.projectId,
        sourceId: artifact.sourceId,
        parentArtifactId: parentId === artifact.sourceId ? null : parentId,
        childArtifactId: artifact.id,
      }));
      if (edges.length) await transaction.insert(lineageEdges).values(edges);
    },
    async findAll(organizationId, filter) {
      const conditions = [eq(artifacts.organizationId, organizationId)];
      if (filter?.sourceId) conditions.push(eq(artifacts.sourceId, filter.sourceId));
      if (filter?.projectId) conditions.push(eq(artifacts.projectId, filter.projectId));
      const artifactRows = await transaction.select().from(artifacts)
        .where(and(...conditions))
        .orderBy(asc(artifacts.createdAt), asc(artifacts.id));
      const edgeRows = filter?.sourceId
        ? await transaction.select().from(lineageEdges).where(and(
            eq(lineageEdges.organizationId, organizationId),
            eq(lineageEdges.sourceId, filter.sourceId),
          )).orderBy(asc(lineageEdges.createdAt), asc(lineageEdges.id))
        : [];
      const parentsByChild = new Map<string, string[]>();
      for (const edge of edgeRows) {
        const parents = parentsByChild.get(edge.childArtifactId) ?? [];
        parents.push(edge.parentArtifactId ?? edge.sourceId);
        parentsByChild.set(edge.childArtifactId, parents);
      }
      return artifactRows.map((row) => ({
        id: row.id,
        organizationId: row.organizationId,
        projectId: row.projectId,
        sourceId: row.sourceId,
        connectorId: row.connectorId,
        kind: artifactKindSchema.parse(row.kind),
        locator: row.locator,
        parentArtifactIds: parentsByChild.get(row.id) ?? [],
        createdAt: row.createdAt.toISOString(),
      }));
    },
  };
}
