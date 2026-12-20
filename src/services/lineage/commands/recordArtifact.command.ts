import { getDescendantIds, LineageDepthExceededError } from "../../../../packages/engine/src";
import { ROLE_PERMISSIONS } from "../../../constants";
import { CONTROLLED_RETRIEVAL_ENDPOINT } from "@afterimage/contracts";
import { AuditAction, Permission, ResurrectionDisposition, SystemKind } from "../../../enums";
import { conflict, ERROR_MESSAGES, forbidden, invalid, lineageDepthExceeded, notFound } from "../../../errors";
import type { CatalogUnitOfWork, Clock, IdGenerator } from "../../../interfaces";
import type { Artifact } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, recordArtifactSchema } from "../../../validators";

type Dependencies = { unitOfWork: CatalogUnitOfWork; ids: IdGenerator; clock: Clock };

export async function recordArtifactCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Artifact> {
  const request = parseInput(recordArtifactSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.LineageWrite)) throw forbidden();

  const result = await dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const project = await repositories.projects.findById(context.organizationId, request.projectId);
    if (!project) throw notFound("Lineage parent");
    const projectLocked = await repositories.projects.lockForUpdate(context.organizationId, project.id);
    if (!projectLocked) throw notFound("Lineage parent");
    const source = await repositories.sources.findById(context.organizationId, request.sourceId);
    const connector = await repositories.connectors.findById(context.organizationId, request.connectorId);
    if (!source || !connector) throw notFound("Lineage parent");
    if (source.projectId !== project.id || connector.projectId !== project.id) {
      throw invalid(ERROR_MESSAGES.ArtifactProjectMismatch);
    }
    if (request.embedding && (connector.systemKind !== SystemKind.VectorIndex
      || connector.endpointRef !== CONTROLLED_RETRIEVAL_ENDPOINT)) {
      throw invalid(ERROR_MESSAGES.ControlledVectorScope);
    }

    const tombstones = await repositories.tombstones.findAll(context.organizationId, {
      projectId: project.id,
      sourceId: source.id,
    });
    if (tombstones.length) {
      const detectedAt = dependencies.clock.now().toISOString();
      for (const tombstone of tombstones) {
        const eventId = dependencies.ids.next();
        await repositories.resurrectionEvents.insert({
          id: eventId,
          organizationId: context.organizationId,
          projectId: project.id,
          sourceId: source.id,
          tombstoneId: tombstone.id,
          fingerprintDigest: tombstone.fingerprintDigest.toLowerCase(),
          disposition: ResurrectionDisposition.Detected,
          detectedAt,
          resolution: null,
          resolvedAt: null,
        });
        await repositories.auditEvents.insert({
          id: dependencies.ids.next(),
          organizationId: context.organizationId,
          action: AuditAction.ResurrectionDetected,
          actorId: context.actorId,
          subjectId: eventId,
          requestId: context.requestId,
          occurredAt: detectedAt,
        });
      }
      return { blockedByTombstone: true as const };
    }

    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: project.id,
    });
    const parentArtifactIds = request.parentArtifactIds.length ? request.parentArtifactIds : [source.id];
    if (new Set(parentArtifactIds).size !== parentArtifactIds.length) throw invalid(ERROR_MESSAGES.DuplicateParentArtifacts);
    const knownArtifactIds = new Set(artifacts.map(({ id }) => id));
    const artifactsById = new Map(artifacts.map((artifact) => [artifact.id, artifact]));
    for (const parentId of parentArtifactIds) {
      if (parentId === source.id) continue;
      if (!knownArtifactIds.has(parentId)) throw notFound("Parent artifact");
      if (artifactsById.get(parentId)?.sourceId !== source.id) throw invalid(ERROR_MESSAGES.ParentArtifactSourceMismatch);
    }
    const artifactId = dependencies.ids.next();
    if (artifactId === source.id || knownArtifactIds.has(artifactId)) {
      throw invalid(ERROR_MESSAGES.ArtifactIdentifierAlreadyExists);
    }

    const artifact: Artifact = {
      id: artifactId,
      organizationId: context.organizationId,
      projectId: project.id,
      sourceId: source.id,
      parentArtifactIds,
      connectorId: connector.id,
      kind: request.kind,
      locator: request.locator,
      createdAt: dependencies.clock.now().toISOString(),
    };
    try {
      getDescendantIds([
        ...artifacts.map(({ id, parentArtifactIds }) => ({ id, parentIds: parentArtifactIds })),
        { id: artifact.id, parentIds: artifact.parentArtifactIds },
      ], source.id);
    } catch (error) {
      if (error instanceof LineageDepthExceededError) throw lineageDepthExceeded();
      throw error;
    }
    await repositories.artifacts.insert(artifact);
    if (request.embedding) {
      await repositories.controlledVectors.insert(
        context.organizationId, project.id, connector.id, artifact.locator, request.embedding,
      );
    }
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.ArtifactRecorded,
      actorId: context.actorId,
      subjectId: artifact.id,
      requestId: context.requestId,
      occurredAt: dependencies.clock.now().toISOString(),
    });
    return { artifact };
  });
  if ("blockedByTombstone" in result) throw conflict(ERROR_MESSAGES.ResurrectionBlocked);
  return result.artifact;
}
