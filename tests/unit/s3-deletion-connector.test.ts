import { describe, expect, it } from "vitest";
import type { ObjectStoreDeletionClient, ObjectStorePresenceClient } from "../../src/interfaces";
import type { Artifact, Connector, Source } from "../../src/models";
import {
  DeletionAttemptResult,
  ConnectorCapability,
  ObservationOutcome,
  S3VersioningStatus,
  SystemKind,
  ArtifactKind,
} from "../../src/enums";
import { createS3DeletionRegistry, createS3VerificationProbes } from "../../src/connectors";
import { S3_TENANT_PREFIX } from "../../src/constants";

const organizationId = "10000000-0000-4000-8000-000000000001";
const projectId = "10000000-0000-4000-8000-000000000003";
const connector: Connector = {
  id: "10000000-0000-4000-8000-000000000002",
  organizationId,
  projectId,
  name: "Synthetic object store",
  systemKind: SystemKind.ObjectStore,
  endpointRef: `afterimage-fixtures/${S3_TENANT_PREFIX}/${organizationId}/projects/${projectId}/`,
  capabilities: [ConnectorCapability.Delete],
  createdAt: "2026-01-01T00:00:00.000Z",
};
const artifact: Artifact = {
  id: "10000000-0000-4000-8000-000000000004",
  organizationId,
  projectId: connector.projectId,
  sourceId: "10000000-0000-4000-8000-000000000005",
  parentArtifactIds: [],
  connectorId: connector.id,
  kind: ArtifactKind.Chunk,
  locator: "synthetic/chunk-01",
  createdAt: "2026-01-01T00:00:00.000Z",
};
const source: Source = {
  id: "10000000-0000-4000-8000-000000000005",
  organizationId,
  projectId,
  connectorId: connector.id,
  name: "Synthetic source object",
  externalRef: "synthetic/source-01",
  fingerprintDigest: "a".repeat(64),
  legalHold: false,
  deletedAt: null,
  createdAt: "2026-01-01T00:00:00.000Z",
};

function createClient(versioning: S3VersioningStatus | null, objectPresent = true) {
  const deleted: { bucket: string; key: string }[] = [];
  let versioningLookups = 0;
  const objectLookups: { bucket: string; key: string }[] = [];
  const client: ObjectStoreDeletionClient & ObjectStorePresenceClient = {
    async getBucketVersioning() {
      versioningLookups += 1;
      return versioning;
    },
    async deleteObject(bucket, key) {
      deleted.push({ bucket, key });
    },
    async objectExists(bucket, key) {
      objectLookups.push({ bucket, key });
      return objectPresent;
    },
  };
  return {
    client,
    deleted,
    objectLookups,
    get versioningLookups() { return versioningLookups; },
  };
}

function getS3Connector(client: ObjectStoreDeletionClient, allowedBuckets: readonly string[]) {
  const connectorAdapter = createS3DeletionRegistry({ client, allowedBuckets }).forSystem(SystemKind.ObjectStore);
  if (!connectorAdapter) throw new Error("Expected the S3 deletion connector to be enabled");
  return connectorAdapter;
}

describe("S3 deletion connector", () => {
  it("deletes only an allowlisted object in an unversioned bucket", async () => {
    const state = createClient(null);
    const adapter = getS3Connector(state.client, ["afterimage-fixtures"]);
    const result = await adapter.deleteArtifact({
      organizationId,
      connector,
      artifact,
      attemptNumber: 1,
      idempotencyKey: "execution-scope-01",
    });
    expect(result).toBe(DeletionAttemptResult.Deleted);
    expect(state.versioningLookups).toBe(1);
    expect(state.deleted).toEqual([{
      bucket: "afterimage-fixtures",
      key: `${S3_TENANT_PREFIX}/${organizationId}/projects/${connector.projectId}/${artifact.locator}`,
    }]);
  });

  it.each([S3VersioningStatus.Enabled, S3VersioningStatus.Suspended])(
    "does not issue a key-only delete when bucket versioning is %s",
    async (versioning) => {
      const state = createClient(versioning);
      const adapter = getS3Connector(state.client, ["afterimage-fixtures"]);
      const result = await adapter.deleteArtifact({
        organizationId,
        connector,
        artifact,
        attemptNumber: 1,
        idempotencyKey: "execution-scope-01",
      });
      expect(result).toBe(DeletionAttemptResult.Unsupported);
      expect(state.deleted).toEqual([]);
    },
  );

  it("does not inspect or mutate a bucket outside the worker allowlist", async () => {
    const state = createClient(null);
    const adapter = getS3Connector(state.client, ["another-allowlisted-bucket"]);
    const result = await adapter.deleteArtifact({
      organizationId,
      connector,
      artifact,
      attemptNumber: 1,
      idempotencyKey: "execution-scope-01",
    });
    expect(result).toBe(DeletionAttemptResult.Unsupported);
    expect(state.versioningLookups).toBe(0);
    expect(state.deleted).toEqual([]);
  });

  it("keeps connector prefixes bound to the trusted organization and project", async () => {
    const state = createClient(null);
    const adapter = getS3Connector(state.client, ["afterimage-fixtures"]);
    const result = await adapter.deleteArtifact({
      organizationId,
      connector: { ...connector, endpointRef: "afterimage-fixtures/organizations/other-org/projects/other-project/" },
      artifact,
      attemptNumber: 1,
      idempotencyKey: "execution-scope-01",
    });
    expect(result).toBe(DeletionAttemptResult.Unsupported);
    expect(state.versioningLookups).toBe(0);
    expect(state.deleted).toEqual([]);
  });

  it("checks object presence without reading object contents", async () => {
    const state = createClient(null, true);
    const probes = createS3VerificationProbes({ client: state.client, allowedBuckets: ["afterimage-fixtures"] });
    const outcome = await probes.connectorProbe.observe({ organizationId, connector, artifact });
    expect(outcome).toBe(ObservationOutcome.Present);
    expect(state.objectLookups).toEqual([{
      bucket: "afterimage-fixtures",
      key: `${S3_TENANT_PREFIX}/${organizationId}/projects/${projectId}/${artifact.locator}`,
    }]);
    expect(state.deleted).toEqual([]);
  });

  it("reports an absent source when an unversioned bucket has no matching key", async () => {
    const state = createClient(null, false);
    const probes = createS3VerificationProbes({ client: state.client, allowedBuckets: ["afterimage-fixtures"] });
    const outcome = await probes.sourceProbe.observe({ organizationId, source, connector });
    expect(outcome).toBe(ObservationOutcome.Absent);
  });

  it("keeps versioned bucket presence unknown instead of mistaking a delete marker for erasure", async () => {
    const state = createClient(S3VersioningStatus.Enabled, false);
    const probes = createS3VerificationProbes({ client: state.client, allowedBuckets: ["afterimage-fixtures"] });
    const outcome = await probes.connectorProbe.observe({ organizationId, connector, artifact });
    expect(outcome).toBe(ObservationOutcome.Unreachable);
    expect(state.objectLookups).toEqual([]);
  });
});
