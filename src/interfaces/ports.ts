import type { DomainEventName } from "../constants";
import type { ObservationOutcome } from "../enums";
import type { Artifact, Connector, Source } from "../models";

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
  sign(payload: string): string;
  verify(payload: string, signature: string): boolean;
}

export type ProbeRequest = { organizationId: string; connector: Connector; artifact: Artifact };

export interface ConnectorProbe {
  observe(request: ProbeRequest): Promise<ObservationOutcome>;
}

export interface SourceProbe {
  observe(request: { organizationId: string; source: Source }): Promise<ObservationOutcome>;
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
