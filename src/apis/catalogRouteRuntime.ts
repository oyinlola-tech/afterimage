import { randomUUID } from "node:crypto";
import { KMSClient } from "@aws-sdk/client-kms";
import { loadAuthConfig, loadDeletionQueueConfig, loadReceiptSigningConfig, loadS3DeletionConfig } from "../configs";
import { createPostgresDatabase } from "../databases";
import {
  createPostgresCatalogPorts,
  createPostgresOrganizationUnitOfWork,
  createPostgresVerificationUnitOfWork,
} from "../repositories";
import { createKmsReceiptSigner, createLocalHmacSigner, sha256Hasher } from "../lib";
import { ConfigurationError } from "../errors";
import { SystemKind } from "../enums";
import { createCognitoAuthenticator } from "./cognitoAuthenticator";
import {
  createS3ObjectStoreClient,
  createS3VerificationProbes,
  createControlledRetrievalConnector,
  createConnectorHealthProvider,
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
  const controlled = createControlledRetrievalConnector(database);
  return {
    authenticator: createCognitoAuthenticator(auth.userPoolId, auth.appClientId),
    memberships: ports.memberships,
    organizationUnitOfWork: createPostgresOrganizationUnitOfWork(database),
    unitOfWork: ports.unitOfWork,
    vectorSearch: controlled,
    connectorHealth: createConnectorHealthProvider(database, s3Client, s3Configuration.allowedBuckets),
    deletionUnitOfWork: ports.deletionUnitOfWork,
    deletionExecutionUnitOfWork: ports.deletionExecutionUnitOfWork,
    deletionJobPublisher: readDeletionJobPublisher(),
    verificationUnitOfWork: createPostgresVerificationUnitOfWork(database),
    sourceProbe: {
      observe: (request: Parameters<typeof controlled.sourceProbe.observe>[0]) => request.connector.systemKind === SystemKind.Database
        || request.connector.systemKind === SystemKind.VectorIndex
        ? controlled.sourceProbe.observe(request) : verificationProbes.sourceProbe.observe(request),
    },
    connectorProbe: {
      observe: (request: Parameters<typeof controlled.connectorProbe.observe>[0]) => request.connector.systemKind === SystemKind.Database
        || request.connector.systemKind === SystemKind.VectorIndex
        ? controlled.connectorProbe.observe(request) : verificationProbes.connectorProbe.observe(request),
    },
    resurrectionUnitOfWork: ports.resurrectionUnitOfWork,
    receiptUnitOfWork: ports.receiptUnitOfWork,
    hasher: sha256Hasher,
    signer: signing?.kind === "kms" ? createKmsReceiptSigner(signing.keyId, new KMSClient({}), signing.historicalKeys)
      : signing?.kind === "local" ? createLocalHmacSigner(signing.keyId, signing.secret) : undefined,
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
