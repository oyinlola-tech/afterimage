import { and, eq } from "drizzle-orm";
import { controlledRetrievalRecords, withTenantTransaction, type PostgresDatabase } from "../databases";
import { CONTROLLED_RETRIEVAL_ENDPOINT } from "@afterimage/contracts";
import { ArtifactKind, ConnectorCapability, DeletionAttemptResult, ObservationOutcome, SystemKind } from "../enums";
import type { Connector } from "../models";
import type { ConnectorProbe, DeletionConnectorRegistry, ProbeRequest, SourceProbe } from "../interfaces";

function isScoped(request: ProbeRequest): boolean {
  const { organizationId, connector, artifact } = request;
  return (connector.systemKind === SystemKind.Database || connector.systemKind === SystemKind.VectorIndex)
    && connector.endpointRef === CONTROLLED_RETRIEVAL_ENDPOINT
    && connector.organizationId === organizationId
    && artifact.organizationId === organizationId
    && connector.projectId === artifact.projectId
    && connector.id === artifact.connectorId;
}

function scope(organizationId: string, connector: Connector, locator: string) {
  return and(
    eq(controlledRetrievalRecords.organizationId, organizationId),
    eq(controlledRetrievalRecords.projectId, connector.projectId),
    eq(controlledRetrievalRecords.connectorId, connector.id),
    eq(controlledRetrievalRecords.locator, locator),
  );
}

export function createControlledRetrievalConnector(database: PostgresDatabase): {
  deletionRegistry: DeletionConnectorRegistry;
  connectorProbe: ConnectorProbe;
  sourceProbe: SourceProbe;
} {
  async function observe(request: ProbeRequest): Promise<ObservationOutcome> {
    if (!isScoped(request) || !request.connector.capabilities.includes(ConnectorCapability.Verify)) {
      return ObservationOutcome.Unreachable;
    }
    return withTenantTransaction(database, request.organizationId, async (transaction) => {
      const rows = await transaction.select({ locator: controlledRetrievalRecords.locator })
        .from(controlledRetrievalRecords)
        .where(scope(request.organizationId, request.connector, request.artifact.locator)).limit(1);
      return rows.length ? ObservationOutcome.Present : ObservationOutcome.Absent;
    });
  }
  return {
    deletionRegistry: {
      forSystem(kind) {
        if (kind !== SystemKind.Database && kind !== SystemKind.VectorIndex) return null;
        return {
          async deleteArtifact(request) {
            if (!isScoped(request) || !request.connector.capabilities.includes(ConnectorCapability.Delete)) {
              return DeletionAttemptResult.Unsupported;
            }
            await withTenantTransaction(database, request.organizationId, async (transaction) => {
              await transaction.delete(controlledRetrievalRecords)
                .where(scope(request.organizationId, request.connector, request.artifact.locator));
            });
            return DeletionAttemptResult.Deleted;
          },
        };
      },
    },
    connectorProbe: { observe },
    sourceProbe: {
      observe({ organizationId, source, connector }) {
        return observe({
          organizationId,
          connector,
          artifact: {
            id: source.id, organizationId: source.organizationId, projectId: source.projectId,
            sourceId: source.id, connectorId: source.connectorId, locator: source.externalRef,
            parentArtifactIds: [], kind: ArtifactKind.SourceDocument, createdAt: source.createdAt,
          },
        });
      },
    },
  };
}
