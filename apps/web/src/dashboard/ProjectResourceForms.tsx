import type { FormEvent } from "react";
import type { ConnectorListResponse } from "@afterimage/contracts";
import { LIMITS, SystemKind, systemKindSchema } from "@afterimage/contracts";

type Connector = ConnectorListResponse["data"]["items"][number];

export function ProjectResourceForms({
  connectors,
  connectorId,
  connectorName,
  endpointRef,
  systemKind,
  sourceName,
  externalRef,
  fingerprintDigest,
  busy,
  onConnectorIdChange,
  onConnectorNameChange,
  onEndpointRefChange,
  onSystemKindChange,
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
  sourceName: string;
  externalRef: string;
  fingerprintDigest: string;
  busy: boolean;
  onConnectorIdChange: (value: string) => void;
  onConnectorNameChange: (value: string) => void;
  onEndpointRefChange: (value: string) => void;
  onSystemKindChange: (value: (typeof SystemKind)[keyof typeof SystemKind]) => void;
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
        <p className="console-muted">The dashboard currently declares deletion support for this reference.</p>
        <label>Name<input maxLength={LIMITS.nameMaxLength} onChange={(event) => onConnectorNameChange(event.target.value)} required value={connectorName} /></label>
        <label>System<select onChange={(event) => onSystemKindChange(systemKindSchema.parse(event.target.value))} value={systemKind}>
          {Object.values(SystemKind).map((kind) => <option key={kind} value={kind}>{kind.replaceAll("_", " ")}</option>)}
        </select></label>
        <label>Endpoint reference<input maxLength={LIMITS.externalRefMaxLength} onChange={(event) => onEndpointRefChange(event.target.value)} required value={endpointRef} /></label>
        <button className="console-button is-primary" disabled={busy} type="submit">Register reference</button>
      </form>
      <form className="console-resource-form" onSubmit={onCreateSource}>
        <h3>Register synthetic source metadata</h3>
        <p className="console-muted">Send a SHA-256 digest and reference only. Do not paste or upload document contents.</p>
        <label>Connector<select disabled={!connectors.length} onChange={(event) => onConnectorIdChange(event.target.value)} required value={connectorId}>
          {connectors.map((connector) => <option key={connector.id} value={connector.id}>{connector.name} · {connector.systemKind}</option>)}
        </select></label>
        <label>Name<input maxLength={LIMITS.nameMaxLength} onChange={(event) => onSourceNameChange(event.target.value)} required value={sourceName} /></label>
        <label>External reference<input maxLength={LIMITS.externalRefMaxLength} onChange={(event) => onExternalRefChange(event.target.value)} required value={externalRef} /></label>
        <label>SHA-256 digest<input minLength={64} maxLength={64} onChange={(event) => onFingerprintDigestChange(event.target.value)} pattern="[A-Fa-f0-9]{64}" required value={fingerprintDigest} /></label>
        <button className="console-button is-primary" disabled={busy || !connectorId} type="submit">Register source</button>
      </form>
    </div>
  );
}
