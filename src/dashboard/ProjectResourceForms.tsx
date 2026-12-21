import type { FormEvent } from "react";
import type { ConnectorCapability, ConnectorListResponse } from "@afterimage/contracts";
import { ConnectorCapability as ConnectorCapabilities, LIMITS, SystemKind, systemKindSchema } from "@afterimage/contracts";

type Connector = ConnectorListResponse["data"]["items"][number];

export function ProjectResourceForms({
  connectors,
  connectorId,
  connectorName,
  endpointRef,
  systemKind,
  capabilities,
  sourceName,
  externalRef,
  fingerprintDigest,
  busy,
  onConnectorIdChange,
  onConnectorNameChange,
  onEndpointRefChange,
  onSystemKindChange,
  onCapabilityToggle,
  onSourceNameChange,
  onExternalRefChange,
  onFingerprintDigestChange,
  onCreateConnector,
  onCreateSource,
}: {
  connectors: Connector[];
  connectorId: string;
  connectorName: string;
  endpointRef: string;
  systemKind: (typeof SystemKind)[keyof typeof SystemKind];
  capabilities: ConnectorCapability[];
  sourceName: string;
  externalRef: string;
  fingerprintDigest: string;
  busy: boolean;
  onConnectorIdChange: (value: string) => void;
  onConnectorNameChange: (value: string) => void;
  onEndpointRefChange: (value: string) => void;
  onSystemKindChange: (value: (typeof SystemKind)[keyof typeof SystemKind]) => void;
  onCapabilityToggle: (value: ConnectorCapability, checked: boolean) => void;
  onSourceNameChange: (value: string) => void;
  onExternalRefChange: (value: string) => void;
  onFingerprintDigestChange: (value: string) => void;
  onCreateConnector: (event: FormEvent<HTMLFormElement>) => void;
  onCreateSource: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div className="console-resource-forms">
      <form className="console-resource-form" onSubmit={onCreateConnector}>
        <h3>Register a connector reference</h3>
        <p className="console-muted">This stores metadata only. Declared operations are not provider connections or proof of coverage.</p>
        <label>
          Name
          <input
            maxLength={LIMITS.nameMaxLength}
            onChange={(event) => onConnectorNameChange(event.target.value)}
            required
            value={connectorName}
          />
        </label>
        <label>
          System
          <select
            onChange={(event) => onSystemKindChange(systemKindSchema.parse(event.target.value))}
            value={systemKind}
          >
            {Object.values(SystemKind).map((kind) => (
              <option key={kind} value={kind}>{kind.replaceAll("_", " ")}</option>
            ))}
          </select>
        </label>
        <label>
          Endpoint reference
          <input
            maxLength={LIMITS.externalRefMaxLength}
            onChange={(event) => onEndpointRefChange(event.target.value)}
            required
            value={endpointRef}
          />
        </label>
        <fieldset className="console-capability-options">
          <legend>Declared operations</legend>
          {Object.values(ConnectorCapabilities).map((capability) => (
            <label key={capability}>
              <input
                checked={capabilities.includes(capability)}
                onChange={(event) => onCapabilityToggle(capability, event.target.checked)}
                type="checkbox"
              />
              {capability}
            </label>
          ))}
        </fieldset>
        <button className="console-button is-primary" disabled={busy} type="submit">Register reference</button>
      </form>
      <form className="console-resource-form" onSubmit={onCreateSource}>
        <h3>Register synthetic source metadata</h3>
        <p className="console-muted">Send a SHA-256 digest and reference only. Do not paste or upload document contents.</p>
        <label>
          Connector
          <select
            disabled={!connectors.length}
            onChange={(event) => onConnectorIdChange(event.target.value)}
            required
            value={connectorId}
          >
            {connectors.map((connector) => (
              <option key={connector.id} value={connector.id}>
                {connector.name} · {connector.systemKind}
              </option>
            ))}
          </select>
        </label>
        <label>
          Name
          <input
            maxLength={LIMITS.nameMaxLength}
            onChange={(event) => onSourceNameChange(event.target.value)}
            required
            value={sourceName}
          />
        </label>
        <label>
          External reference
          <input
            maxLength={LIMITS.externalRefMaxLength}
            onChange={(event) => onExternalRefChange(event.target.value)}
            required
            value={externalRef}
          />
        </label>
        <label>
          SHA-256 digest
          <input
            minLength={64}
            maxLength={64}
            onChange={(event) => onFingerprintDigestChange(event.target.value)}
            pattern="[A-Fa-f0-9]{64}"
            required
            value={fingerprintDigest}
          />
        </label>
        <button className="console-button is-primary" disabled={busy || !connectorId} type="submit">Register source</button>
      </form>
    </div>
  );
}
