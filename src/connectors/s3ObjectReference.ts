import { S3_TENANT_PREFIX } from "../constants";
import { SystemKind } from "../enums";
import type { Connector } from "../models";

type S3ObjectReferenceInput = {
  organizationId: string;
  projectId: string;
  resourceOrganizationId: string;
  resourceConnectorId: string;
  locator: string;
  connector: Connector;
};

export type S3ObjectReference = { bucket: string; key: string };

export function resolveS3ObjectReference(
  input: S3ObjectReferenceInput,
  allowedBuckets: ReadonlySet<string>,
): S3ObjectReference | null {
  const { organizationId, projectId, resourceOrganizationId, resourceConnectorId, locator, connector } = input;
  const separator = connector.endpointRef.indexOf("/");
  if (separator <= 0) return null;
  const bucket = connector.endpointRef.slice(0, separator);
  const prefix = connector.endpointRef.slice(separator + 1);
  const expectedPrefix = `${S3_TENANT_PREFIX}/${organizationId}/projects/${projectId}/`;
  const scopeMatches = connector.systemKind === SystemKind.ObjectStore
    && connector.organizationId === organizationId
    && connector.projectId === projectId
    && resourceOrganizationId === organizationId
    && resourceConnectorId === connector.id;
  if (
    !scopeMatches
    || prefix !== expectedPrefix
    || !locator
    || locator.startsWith("/")
    || !allowedBuckets.has(bucket)
  ) return null;
  return { bucket, key: `${prefix}${locator}` };
}
