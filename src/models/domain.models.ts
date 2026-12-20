import type {
  ArtifactKind,
  ArtifactVerdict,
  AuditAction,
  DeletionStatus,
  DeletionJobStatus,
  DeletionAttemptResult,
  DeletionAttemptErrorClass,
  DeletionOperation,
  ObservationOutcome,
  Role,
  ResurrectionDisposition,
  ResurrectionResolution,
  RetryState,
  SystemKind,
  ConnectorCapability,
  VerificationStatus,
} from "../enums";

export type TenantRecord = { id: string; organizationId: string };

export type Organization = { id: string; name: string; createdAt: string };
export type Membership = { organizationId: string; userId: string; role: Role; createdAt: string };

export type Project = TenantRecord & { name: string; description: string; createdAt: string };

export type Source = TenantRecord & {
  projectId: string;
  connectorId: string;
  name: string;
  externalRef: string;
  fingerprintDigest: string;
  legalHold: boolean;
  deletedAt: string | null;
  createdAt: string;
};

export type Connector = TenantRecord & {
  projectId: string;
  name: string;
  systemKind: SystemKind;
  endpointRef: string;
  capabilities: ConnectorCapability[];
  createdAt: string;
};

export type Artifact = TenantRecord & {
  projectId: string;
  sourceId: string;
  parentArtifactIds: string[];
  connectorId: string;
  kind: ArtifactKind;
  locator: string;
  createdAt: string;
};

export type ArtifactCheck = {
  artifactId: string;
  connectorId: string | null;
  outcome: ObservationOutcome;
  verdict: ArtifactVerdict;
  observedAt: string;
};

export type Deletion = TenantRecord & {
  projectId: string;
  sourceId: string;
  status: DeletionStatus;
  reason: string;
  idempotencyKey: string;
  requestedBy: string;
  artifactIds: string[];
  checks: ArtifactCheck[];
  requestedAt: string;
  completedAt: string | null;
};

export type DeletionAttempt = TenantRecord & {
  deletionId: string;
  executionKey: string;
  scopeKey: string;
  connectorId: string;
  artifactId: string | null;
  attemptNumber: number;
  operation: DeletionOperation;
  result: DeletionAttemptResult;
  errorClass: DeletionAttemptErrorClass | null;
  retryState: RetryState;
  startedAt: string | null;
  completedAt: string | null;
};

export type DeletionJob = TenantRecord & {
  id: string;
  deletionId: string;
  attemptId: string;
  executionKey: string;
  attemptNumber: number;
  claimCount: number;
  connectorId: string;
  artifact: Artifact;
  status: DeletionJobStatus;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
};

export type Tombstone = TenantRecord & {
  projectId: string;
  sourceId: string;
  deletionId: string;
  fingerprintDigest: string;
  createdAt: string;
};

export type VerificationRun = TenantRecord & {
  projectId: string;
  sourceId: string;
  deletionId: string;
  status: VerificationStatus;
  checks: ArtifactCheck[];
  startedAt: string;
  completedAt: string;
};

export type ResurrectionEvent = TenantRecord & {
  projectId: string;
  sourceId: string;
  tombstoneId: string;
  fingerprintDigest: string;
  disposition: ResurrectionDisposition;
  detectedAt: string;
  resolution: ResurrectionResolution | null;
  resolvedAt: string | null;
};

export type Receipt = TenantRecord & {
  deletionId: string;
  version: string;
  payload: string;
  digest: string;
  signature: string;
  keyId: string;
  issuedAt: string;
};

export type AuditEvent = TenantRecord & {
  action: AuditAction;
  actorId: string;
  subjectId: string;
  requestId: string;
  occurredAt: string;
};
