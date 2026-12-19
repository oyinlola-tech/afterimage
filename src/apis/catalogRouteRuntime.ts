import { randomUUID } from "node:crypto";
import { loadAuthConfig, loadDeletionQueueConfig, loadReceiptSigningConfig, loadS3DeletionConfig } from "../configs";
import { createPostgresDatabase } from "../databases";
import {
  createPostgresCatalogPorts,
  createPostgresOrganizationUnitOfWork,
  createPostgresVerificationUnitOfWork,
} from "../repositories";
import { createLocalHmacSigner, sha256Hasher } from "../lib";
import { ConfigurationError } from "../errors";
import { createCognitoAuthenticator } from "./cognitoAuthenticator";
import {
  createS3ObjectStoreClient,
  createS3VerificationProbes,
} from "../connectors";
import { createSqsDeletionJobPublisher } from "../queues";

export function createCatalogRouteRuntime() {
  const auth = loadAuthConfig();
  const { database } = createPostgresDatabase();
  const ports = createPostgresCatalogPorts(database);
  const signing = readReceiptSigningConfig();
  const s3Configuration = loadS3DeletionConfig();
  const s3Client = s3Configuration.region && s3Configuration.allowedBuckets.length > 0
    ? createS3ObjectStoreClient(s3Configuration.region)
    : null;
  const verificationProbes = createS3VerificationProbes({
    client: s3Client,
    allowedBuckets: s3Configuration.allowedBuckets,
  });
  return {
    authenticator: createCognitoAuthenticator(auth.userPoolId, auth.appClientId),
    memberships: ports.memberships,
    organizationUnitOfWork: createPostgresOrganizationUnitOfWork(database),
    unitOfWork: ports.unitOfWork,
    deletionUnitOfWork: ports.deletionUnitOfWork,
    deletionExecutionUnitOfWork: ports.deletionExecutionUnitOfWork,
    deletionJobPublisher: readDeletionJobPublisher(),
    verificationUnitOfWork: createPostgresVerificationUnitOfWork(database),
    ...verificationProbes,
    resurrectionUnitOfWork: ports.resurrectionUnitOfWork,
    receiptUnitOfWork: ports.receiptUnitOfWork,
    hasher: sha256Hasher,
    signer: signing ? createLocalHmacSigner(signing.keyId, signing.secret) : undefined,
    ids: { next: randomUUID },
    clock: { now: () => new Date() },
  };
}

function readDeletionJobPublisher() {
  try {
    return createSqsDeletionJobPublisher(loadDeletionQueueConfig());
  } catch (error) {
    if (error instanceof ConfigurationError) return undefined;
    throw error;
  }
}

function readReceiptSigningConfig() {
  try {
    return loadReceiptSigningConfig();
  } catch (error) {
    if (error instanceof ConfigurationError) return null;
    throw error;
  }
}
