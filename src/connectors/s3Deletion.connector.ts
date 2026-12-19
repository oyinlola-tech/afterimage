import { DeletionAttemptResult, S3VersioningStatus, SystemKind } from "../enums";
import type { DeletionConnectorRegistry, ObjectStoreDeletionClient, ProbeRequest } from "../interfaces";
import { resolveS3ObjectReference } from "./s3ObjectReference";

type S3DeletionRequest = ProbeRequest & { attemptNumber: number; idempotencyKey: string };
type Dependencies = { client: ObjectStoreDeletionClient | null; allowedBuckets: readonly string[] };

export function createS3DeletionRegistry({ client, allowedBuckets }: Dependencies): DeletionConnectorRegistry {
  const allowlist = new Set(allowedBuckets);
  return {
    forSystem(systemKind) {
      return systemKind === SystemKind.ObjectStore && client && allowlist.size > 0
        ? { deleteArtifact: (request) => deleteS3Artifact(request, client, allowlist) }
        : null;
    },
  };
}

async function deleteS3Artifact(
  request: S3DeletionRequest,
  client: ObjectStoreDeletionClient,
  allowedBuckets: ReadonlySet<string>,
): Promise<DeletionAttemptResult> {
  const object = resolveS3ObjectReference({
    organizationId: request.organizationId,
    projectId: request.artifact.projectId,
    resourceOrganizationId: request.artifact.organizationId,
    resourceConnectorId: request.artifact.connectorId,
    locator: request.artifact.locator,
    connector: request.connector,
  }, allowedBuckets);
  if (!object) {
    return DeletionAttemptResult.Unsupported;
  }
  const versioning = await client.getBucketVersioning(object.bucket);
  if (versioning === S3VersioningStatus.Enabled || versioning === S3VersioningStatus.Suspended) {
    return DeletionAttemptResult.Unsupported;
  }
  await client.deleteObject(object.bucket, object.key);
  return DeletionAttemptResult.Deleted;
}
