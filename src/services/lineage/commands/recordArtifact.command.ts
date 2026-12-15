import { ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { forbidden, invalid, notFound } from "../../../errors";
import type { Clock, IdGenerator, UnitOfWork } from "../../../interfaces";
import type { Artifact } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, recordArtifactSchema } from "../../../validators";

type Dependencies = { unitOfWork: UnitOfWork; ids: IdGenerator; clock: Clock };

export async function recordArtifactCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Artifact> {
  const request = parseInput(recordArtifactSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.LineageWrite)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const source = await repositories.sources.findById(context.organizationId, request.sourceId);
    const connector = await repositories.connectors.findById(context.organizationId, request.connectorId);
    const project = await repositories.projects.findById(context.organizationId, request.projectId);
    if (!source || !connector || !project) throw notFound("Lineage parent");
    if (source.projectId !== project.id || connector.projectId !== project.id) {
      throw invalid("Source, connector, and project must share the same tenant and project");
    }

    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: project.id,
    });
    const parentArtifactIds = request.parentArtifactIds.length ? request.parentArtifactIds : [source.id];
    if (new Set(parentArtifactIds).size !== parentArtifactIds.length) throw invalid("Parent artifacts must be unique");
    const knownArtifactIds = new Set(artifacts.map(({ id }) => id));
    const artifactsById = new Map(artifacts.map((artifact) => [artifact.id, artifact]));
    for (const parentId of parentArtifactIds) {
      if (parentId === source.id) continue;
      if (!knownArtifactIds.has(parentId)) throw notFound("Parent artifact");
      if (artifactsById.get(parentId)?.sourceId !== source.id) throw invalid("Parent artifact must belong to this source");
    }
    const artifactId = dependencies.ids.next();
    if (artifactId === source.id || knownArtifactIds.has(artifactId)) {
      throw invalid("Artifact identifier already exists");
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
    await repositories.artifacts.insert(artifact);
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.ArtifactRecorded,
      actorId: context.actorId,
      subjectId: artifact.id,
      requestId: context.requestId,
      occurredAt: dependencies.clock.now().toISOString(),
    });
    return artifact;
  });
}
