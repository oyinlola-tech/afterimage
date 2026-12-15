import { getDescendantIds, LineageDepthExceededError } from "../../../../packages/engine/src";
import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, lineageDepthExceeded, notFound } from "../../../errors";
import type { Repositories } from "../../../interfaces";
import type { Artifact, Source } from "../../../models";
import type { TenantContext } from "../../../types";

export type SourceLineage = { source: Source; artifacts: Artifact[] };

export async function getSourceLineageQuery(
  context: TenantContext,
  sourceId: string,
  repositories: Pick<Repositories, "sources" | "artifacts">,
): Promise<SourceLineage> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.LineageRead)) throw forbidden();
  const source = await repositories.sources.findById(context.organizationId, sourceId);
  if (!source) throw notFound("Source");
  const artifacts = await repositories.artifacts.findAll(context.organizationId, {
    sourceId,
    projectId: source.projectId,
  });
  let order: string[];
  try {
    order = getDescendantIds(
      artifacts.map(({ id, parentArtifactIds }) => ({ id, parentIds: parentArtifactIds })),
      sourceId,
    );
  } catch (error) {
    if (error instanceof LineageDepthExceededError) throw lineageDepthExceeded();
    throw error;
  }
  const byId = new Map(artifacts.map((artifact) => [artifact.id, artifact]));
  return { source, artifacts: order.map((id) => byId.get(id)).filter((item): item is Artifact => !!item) };
}
