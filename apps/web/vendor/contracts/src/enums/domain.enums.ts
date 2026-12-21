export const Role = {
  Owner: "owner",
  Admin: "admin",
  Operator: "operator",
  Auditor: "auditor",
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export const MembershipStatus = { Active: "active", Invited: "invited", Suspended: "suspended" } as const;
export type MembershipStatus = (typeof MembershipStatus)[keyof typeof MembershipStatus];

export const ResourceStatus = {
  Active: "active",
  Deleted: "deleted",
  Configured: "configured",
  LegalHold: "legal hold",
} as const;
export type ResourceStatus = (typeof ResourceStatus)[keyof typeof ResourceStatus];

export const ServiceStatus = { Available: "available" } as const;
export type ServiceStatus = (typeof ServiceStatus)[keyof typeof ServiceStatus];

export const SourceType = { Document: "document" } as const;
export type SourceType = (typeof SourceType)[keyof typeof SourceType];

export const LineageRelationship = { DerivedFrom: "derived_from" } as const;
export type LineageRelationship = (typeof LineageRelationship)[keyof typeof LineageRelationship];

export const Permission = {
  OrganizationManage: "organization:manage",
  ProjectManage: "project:manage",
  ProjectRead: "project:read",
  ConnectorRead: "connector:read",
  SourceManage: "source:manage",
  SourceHoldManage: "source:hold_manage",
  ConnectorManage: "connector:manage",
  LineageWrite: "lineage:write",
  LineageRead: "lineage:read",
  DeletionRequest: "deletion:request",
  DeletionExecute: "deletion:execute",
  DeletionRead: "deletion:read",
  VerificationRun: "verification:run",
  ReceiptIssue: "receipt:issue",
  ReceiptRead: "receipt:read",
  ResurrectionRead: "resurrection:read",
  ResurrectionCheck: "resurrection:check",
  ResurrectionResolve: "resurrection:resolve",
  AuditRead: "audit:read",
} as const;
export type Permission = (typeof Permission)[keyof typeof Permission];

export const SystemKind = {
  ObjectStore: "object_store",
  VectorIndex: "vector_index",
  SearchIndex: "search_index",
  Cache: "cache",
  Database: "database",
  Simulation: "simulation",
} as const;
export type SystemKind = (typeof SystemKind)[keyof typeof SystemKind];
export const ConnectorHealth = { Reachable: "reachable", Unavailable: "unavailable", Unsupported: "unsupported" } as const;
export type ConnectorHealth = (typeof ConnectorHealth)[keyof typeof ConnectorHealth];

export const ConnectorCapability = {
  Connect: "connect",
  HealthCheck: "health_check",
  Discover: "discover",
  Register: "register",
  Delete: "delete",
  Verify: "verify",
  Inspect: "inspect",
  Close: "close",
} as const;
export type ConnectorCapability = (typeof ConnectorCapability)[keyof typeof ConnectorCapability];

export const ArtifactKind = {
  SourceDocument: "source_document",
  ParsedText: "parsed_text",
  Chunk: "chunk",
  Embedding: "embedding",
  IndexEntry: "index_entry",
  CacheEntry: "cache_entry",
  Summary: "summary",
} as const;
export type ArtifactKind = (typeof ArtifactKind)[keyof typeof ArtifactKind];

export const DeletionStatus = {
  Requested: "requested",
  Verifying: "verifying",
  Verified: "verified",
  PartiallyVerified: "partially_verified",
  Failed: "failed",
  Held: "held",
} as const;
export type DeletionStatus = (typeof DeletionStatus)[keyof typeof DeletionStatus];

export const DeletionOperation = { Delete: "delete" } as const;
export type DeletionOperation = (typeof DeletionOperation)[keyof typeof DeletionOperation];

export const DeletionScopeKind = { Source: "source", Artifact: "artifact" } as const;
export type DeletionScopeKind = (typeof DeletionScopeKind)[keyof typeof DeletionScopeKind];

export const DeletionScopeBlockReason = {
  LegalHold: "legal_hold",
  AlreadyDeleted: "already_deleted",
  TombstoneExists: "tombstone_exists",
} as const;
export type DeletionScopeBlockReason = (typeof DeletionScopeBlockReason)[keyof typeof DeletionScopeBlockReason];

export const VerificationProbeType = { RetrievalPresence: "retrieval_presence" } as const;
export type VerificationProbeType =
  (typeof VerificationProbeType)[keyof typeof VerificationProbeType];

export const DeletionAttemptResult = {
  Pending: "pending",
  Deleted: "deleted",
  Retained: "retained",
  Unsupported: "unsupported",
  Failed: "failed",
  SimulatedDeleted: "simulated_deleted",
  SimulatedRetained: "simulated_retained",
} as const;
export type DeletionAttemptResult =
  (typeof DeletionAttemptResult)[keyof typeof DeletionAttemptResult];

export const RetryState = {
  NotScheduled: "not_scheduled",
  Scheduled: "scheduled",
  Exhausted: "exhausted",
  NotApplicable: "not_applicable",
} as const;
export type RetryState = (typeof RetryState)[keyof typeof RetryState];

export const DeletionJobStatus = {
  Pending: "pending",
  Processing: "processing",
  Completed: "completed",
  Failed: "failed",
} as const;
export type DeletionJobStatus = (typeof DeletionJobStatus)[keyof typeof DeletionJobStatus];


export const DeletionAttemptErrorClass = {
  AdapterFailure: "adapter_failure",
  WorkerClaimsExhausted: "worker_claims_exhausted",
} as const;
export type DeletionAttemptErrorClass =
  (typeof DeletionAttemptErrorClass)[keyof typeof DeletionAttemptErrorClass];

export const ObservationOutcome = {
  Absent: "absent",
  Present: "present",
  Unreachable: "unreachable",
} as const;
export type ObservationOutcome = (typeof ObservationOutcome)[keyof typeof ObservationOutcome];

export const ArtifactVerdict = {
  Gone: "gone",
  Lingering: "lingering",
  Unverified: "unverified",
} as const;
export type ArtifactVerdict = (typeof ArtifactVerdict)[keyof typeof ArtifactVerdict];

export const VerificationStatus = {
  Verified: DeletionStatus.Verified,
  PartiallyVerified: DeletionStatus.PartiallyVerified,
  Failed: DeletionStatus.Failed,
} as const;
export type VerificationStatus = (typeof VerificationStatus)[keyof typeof VerificationStatus];

export const ResurrectionDisposition = { Detected: "detected" } as const;
export type ResurrectionDisposition =
  (typeof ResurrectionDisposition)[keyof typeof ResurrectionDisposition];
export const ResurrectionResolution = {
  ConfirmedBlocked: "confirmed_blocked",
  RemovedExternally: "removed_externally",
  FalsePositive: "false_positive",
  AcceptedRisk: "accepted_risk",
} as const;
export type ResurrectionResolution = (typeof ResurrectionResolution)[keyof typeof ResurrectionResolution];

export const AuditAction = {
  OrganizationCreated: "organization.created",
  MemberAdded: "organization.member_added",
  ProjectCreated: "project.created",
  SourceRegistered: "source.registered",
  SourceLegalHoldEnabled: "source.legal_hold_enabled",
  SourceLegalHoldReleased: "source.legal_hold_released",
  ConnectorRegistered: "connector.registered",
  ArtifactRecorded: "lineage.artifact_recorded",
  DeletionRequested: "deletion.requested",
  DeletionQueued: "deletion.queued",
  DeletionExecutionCompleted: "deletion.execution_completed",
  VerificationCompleted: "verification.completed",
  ReceiptIssued: "receipt.issued",
  ResurrectionDetected: "resurrection.detected",
  ResurrectionResolved: "resurrection.resolved",
} as const;
export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];
