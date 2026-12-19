import { DeletionAttemptResult, RuntimeEnvironment, SystemKind } from "../enums";
import { SIMULATED_CONNECTOR_ENDPOINTS } from "../constants";
import type { ArtifactDeletionConnector, DeletionConnectorRegistry } from "../interfaces";

const simulationDeletionConnector: ArtifactDeletionConnector = {
  async deleteArtifact({ connector, attemptNumber }) {
    if (connector.systemKind !== SystemKind.Simulation) return DeletionAttemptResult.Unsupported;
    if (connector.endpointRef === SIMULATED_CONNECTOR_ENDPOINTS.Delete) {
      return DeletionAttemptResult.SimulatedDeleted;
    }
    if (connector.endpointRef === SIMULATED_CONNECTOR_ENDPOINTS.Retain) {
      return DeletionAttemptResult.SimulatedRetained;
    }
    if (connector.endpointRef === SIMULATED_CONNECTOR_ENDPOINTS.RetainOnce) {
      return attemptNumber === 1
        ? DeletionAttemptResult.SimulatedRetained
        : DeletionAttemptResult.SimulatedDeleted;
    }
    return DeletionAttemptResult.Unsupported;
  },
};

export function createLocalSimulationDeletionRegistry(
  environment: RuntimeEnvironment,
): DeletionConnectorRegistry {
  return {
    forSystem(systemKind) {
      return environment !== RuntimeEnvironment.Production && systemKind === SystemKind.Simulation
        ? simulationDeletionConnector
        : null;
    },
  };
}
