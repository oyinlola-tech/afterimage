import { CONTROLLED_RETRIEVAL_ENDPOINT } from "@afterimage/contracts";
import { and, eq } from "drizzle-orm";
import { controlledRetrievalRecords, withTenantTransaction, type PostgresDatabase } from "../databases";
import { ConnectorCapability, ConnectorHealth, SystemKind } from "../enums";
import type { ConnectorHealthProvider, ObjectStoreClient } from "../interfaces";
import { resolveS3ObjectReference } from "./s3ObjectReference";

export function createConnectorHealthProvider(
  database: PostgresDatabase,
  s3: ObjectStoreClient | null,
  buckets: readonly string[],
): ConnectorHealthProvider {
  const allowed = new Set(buckets);
  return {
    async check(organizationId, connector) {
      if (connector.organizationId !== organizationId
        || !connector.capabilities.includes(ConnectorCapability.HealthCheck)) return ConnectorHealth.Unsupported;
      try {
        if ((connector.systemKind === SystemKind.Database || connector.systemKind === SystemKind.VectorIndex)
          && connector.endpointRef === CONTROLLED_RETRIEVAL_ENDPOINT) {
          await withTenantTransaction(database, organizationId, async (transaction) => {
            await transaction.select({ locator: controlledRetrievalRecords.locator })
              .from(controlledRetrievalRecords).where(and(
                eq(controlledRetrievalRecords.organizationId, organizationId),
                eq(controlledRetrievalRecords.projectId, connector.projectId),
                eq(controlledRetrievalRecords.connectorId, connector.id),
              )).limit(1);
          });
          return ConnectorHealth.Reachable;
        }
        const reference = resolveS3ObjectReference({
          organizationId, projectId: connector.projectId, resourceOrganizationId: organizationId,
          resourceConnectorId: connector.id, locator: "health", connector,
        }, allowed);
        if (!s3 || !reference) return ConnectorHealth.Unsupported;
        await s3.getBucketVersioning(reference.bucket);
        return ConnectorHealth.Reachable;
      } catch {
        return ConnectorHealth.Unavailable;
      }
    },
  };
}
