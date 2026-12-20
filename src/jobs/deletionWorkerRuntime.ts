import { randomUUID } from "node:crypto";
import { createPostgresDatabase } from "../databases";
import { createPostgresCatalogPorts } from "../repositories";
import {
  combineDeletionConnectorRegistries,
  createLocalSimulationDeletionRegistry,
  createS3DeletionRegistry,
  createS3ObjectStoreClient,
  createControlledRetrievalConnector,
} from "../connectors";
import { loadS3DeletionConfig } from "../configs";

export function createDeletionWorkerRuntime() {
  const { database, environment } = createPostgresDatabase();
  const ports = createPostgresCatalogPorts(database);
  const s3Configuration = loadS3DeletionConfig();
  const s3Client = s3Configuration.region && s3Configuration.allowedBuckets.length > 0
    ? createS3ObjectStoreClient(s3Configuration.region)
    : null;
  return {
    unitOfWork: ports.deletionExecutionUnitOfWork,
    connectors: combineDeletionConnectorRegistries(
      createLocalSimulationDeletionRegistry(environment),
      createControlledRetrievalConnector(database).deletionRegistry,
      createS3DeletionRegistry({ client: s3Client, allowedBuckets: s3Configuration.allowedBuckets }),
    ),
    ids: { next: randomUUID },
    clock: { now: () => new Date() },
  };
}
