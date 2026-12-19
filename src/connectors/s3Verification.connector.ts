import { ObservationOutcome, S3VersioningStatus } from "../enums";
import type { ConnectorProbe, ObjectStorePresenceClient, SourceProbe } from "../interfaces";
import { resolveS3ObjectReference } from "./s3ObjectReference";

type Dependencies = { client: ObjectStorePresenceClient | null; allowedBuckets: readonly string[] };

export function createS3VerificationProbes({ client, allowedBuckets }: Dependencies): {
  sourceProbe: SourceProbe;
  connectorProbe: ConnectorProbe;
} {
  const allowlist = new Set(allowedBuckets);
  return {
    sourceProbe: {
      async observe({ organizationId, source, connector }) {
        return observeS3Object({
          organizationId,
          projectId: source.projectId,
          resourceOrganizationId: source.organizationId,
          resourceConnectorId: source.connectorId,
          locator: source.externalRef,
          connector,
        }, client, allowlist);
      },
    },
    connectorProbe: {
      async observe({ organizationId, connector, artifact }) {
        return observeS3Object({
          organizationId,
          projectId: artifact.projectId,
          resourceOrganizationId: artifact.organizationId,
          resourceConnectorId: artifact.connectorId,
          locator: artifact.locator,
          connector,
        }, client, allowlist);
      },
    },
  };
}

async function observeS3Object(
  input: Parameters<typeof resolveS3ObjectReference>[0],
  client: ObjectStorePresenceClient | null,
  allowedBuckets: ReadonlySet<string>,
): Promise<ObservationOutcome> {
  if (!client) return ObservationOutcome.Unreachable;
  const object = resolveS3ObjectReference(input, allowedBuckets);
  if (!object) return ObservationOutcome.Unreachable;
  const versioning = await client.getBucketVersioning(object.bucket);
  if (versioning === S3VersioningStatus.Enabled || versioning === S3VersioningStatus.Suspended) {
    return ObservationOutcome.Unreachable;
  }
  return await client.objectExists(object.bucket, object.key)
    ? ObservationOutcome.Present
    : ObservationOutcome.Absent;
}
