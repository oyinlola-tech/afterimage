import { ObservationOutcome } from "../enums";
import type { ConnectorProbe, SourceProbe } from "../interfaces";

const unavailableSourceProbe: SourceProbe = {
  async observe() { return ObservationOutcome.Unreachable; },
};
const unavailableConnectorProbe: ConnectorProbe = {
  async observe() { return ObservationOutcome.Unreachable; },
};

export const unavailableVerificationProbes = {
  sourceProbe: unavailableSourceProbe,
  connectorProbe: unavailableConnectorProbe,
};
