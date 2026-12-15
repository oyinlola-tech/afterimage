import { wouldCreateCycle } from "../../../../packages/engine/src";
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

  return dependencies.unitOfWork.transaction(async (repositories) => {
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
    if (request.parentArtifactId && !artifacts.some(({ id }) => id === request.parentArtifactId)) {
      throw notFound("Parent artifact");
    }
    const artifactId = dependencies.ids.next();
    if (request.parentArtifactId && wouldCreateCycle(
      artifacts.map(({ id, parentArtifactId }) => ({ id, parentId: parentArtifactId })),
      artifactId,
      request.parentArtifactId,
    )) throw invalid("Artifact relationship would create a cycle");

    const artifact: Artifact = {
      id: artifactId,
      organizationId: context.organizationId,
      projectId: project.id,
      sourceId: source.id,
      parentArtifactId: request.parentArtifactId ?? source.id,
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
