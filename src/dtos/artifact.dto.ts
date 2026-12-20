import type { ArtifactView } from "@afterimage/contracts";
import type { Artifact } from "../models";

export function toArtifactView(artifact: Artifact): ArtifactView {
  return {
    id: artifact.id,
    projectId: artifact.projectId,
    sourceId: artifact.sourceId,
    parentArtifactIds: artifact.parentArtifactIds,
    connectorId: artifact.connectorId,
    kind: artifact.kind,
    locator: artifact.locator,
    createdAt: artifact.createdAt,
  };
}
