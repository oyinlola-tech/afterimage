import type { ConnectorHealth, DeletionAttemptResult, DomainEventName, ObservationOutcome, S3VersioningStatus } from "../enums";
import type { Artifact, Connector, Source } from "../models";
import type { DeletionJobMessage } from "@afterimage/contracts";

export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}

export interface Hasher {
  digest(value: string): string;
}

export interface Signer {
  readonly keyId: string;
  sign(payload: string): string | Promise<string>;
  verify(payload: string, signature: string, keyId?: string): boolean | Promise<boolean>;
}

export type ProbeRequest = { organizationId: string; connector: Connector; artifact: Artifact };

export interface ConnectorProbe {
  observe(request: ProbeRequest): Promise<ObservationOutcome>;
}
export interface VectorSearchProvider {
  search(organizationId: string, connector: Connector, embedding: readonly number[], limit: number):
    Promise<{ locator: string; score: number }[]>;
}
export interface ConnectorHealthProvider {
  check(organizationId: string, connector: Connector): Promise<ConnectorHealth>;
}

export interface ArtifactDeletionConnector {
  deleteArtifact(request: ProbeRequest & { attemptNumber: number; idempotencyKey: string }): Promise<DeletionAttemptResult>;
}

export interface ObjectStoreClient {
  getBucketVersioning(bucket: string): Promise<S3VersioningStatus | null>;
}

export interface ObjectStoreDeletionClient extends ObjectStoreClient {
  deleteObject(bucket: string, key: string): Promise<void>;
}

export interface ObjectStorePresenceClient extends ObjectStoreClient {
  objectExists(bucket: string, key: string): Promise<boolean>;
}

export interface DeletionConnectorRegistry {
  forSystem(systemKind: Connector["systemKind"]): ArtifactDeletionConnector | null;
}

export interface DeletionJobPublisher {
  publish(messages: readonly DeletionJobMessage[]): Promise<void>;
}

export interface SourceProbe {
  observe(request: { organizationId: string; source: Source; connector: Connector }): Promise<ObservationOutcome>;
}

export type AuthenticatedUser = { userId: string };

export interface Authenticator {
  authenticate(credential: string | null): Promise<AuthenticatedUser | null>;
}

export type LogFields = Record<string, unknown>;

export interface Logger {
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
}

export type DomainEvent = {
  name: DomainEventName;
  organizationId: string;
  subjectId: string;
  actorId: string;
  requestId: string;
};

export interface EventBus {
  publish(event: DomainEvent): Promise<void>;
  subscribe(name: DomainEventName, listener: (event: DomainEvent) => Promise<void>): void;
}
