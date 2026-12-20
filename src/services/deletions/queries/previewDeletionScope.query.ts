import { getDeletionScopeBlockReason, getDescendantIds } from "../../../../packages/engine/src";
import { previewDeletionScopeSchema } from "@afterimage/contracts";
import { ROLE_PERMISSIONS } from "../../../constants";
import { DeletionScopeBlockReason, Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { DeletionUnitOfWork } from "../../../interfaces";
import type { Artifact, Source } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput } from "../../../validators";

export type DeletionScopePreview = {
  source: Source;
  artifacts: Artifact[];
  artifactIds: string[];
  blockedReason: DeletionScopeBlockReason | null;
};

export async function previewDeletionScopeQuery(
  context: TenantContext,
  input: unknown,
  unitOfWork: DeletionUnitOfWork,
): Promise<DeletionScopePreview> {
  const request = parseInput(previewDeletionScopeSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRequest)) throw forbidden();
  return unitOfWork.transaction(context.organizationId, async (repositories) => {
    const source = await repositories.sources.findById(context.organizationId, request.sourceId);
    if (!source) throw notFound("Source");
    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: source.projectId,
    });
    const descendants = getDescendantIds(
      artifacts.map(({ id, parentArtifactIds }) => ({ id, parentIds: parentArtifactIds })),
      source.id,
    );
    const descendantSet = new Set(descendants);
    const scopedArtifacts = artifacts.filter(({ id }) => descendantSet.has(id));
    const tombstones = await repositories.tombstones.findAll(context.organizationId, { sourceId: source.id });
    return {
      source,
      artifacts: scopedArtifacts,
      artifactIds: [source.id, ...descendants],
      blockedReason: getDeletionScopeBlockReason(source, tombstones.length > 0),
    };
  });
}
