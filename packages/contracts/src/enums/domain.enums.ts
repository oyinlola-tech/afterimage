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
  ConnectorManage: "connector:manage",
  LineageWrite: "lineage:write",
  LineageRead: "lineage:read",
  DeletionRequest: "deletion:request",
  DeletionRead: "deletion:read",
  VerificationRun: "verification:run",
  ReceiptIssue: "receipt:issue",
  ReceiptRead: "receipt:read",
  ResurrectionRead: "resurrection:read",
  ResurrectionCheck: "resurrection:check",
  AuditRead: "audit:read",
} as const;
export type Permission = (typeof Permission)[keyof typeof Permission];

export const SystemKind = {
  ObjectStore: "object_store",
  VectorIndex: "vector_index",
  SearchIndex: "search_index",
  Cache: "cache",
  Database: "database",
} as const;
export type SystemKind = (typeof SystemKind)[keyof typeof SystemKind];

export const ArtifactKind = {
  SourceDocument: "source_document",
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

export type VerificationStatus =
  | typeof DeletionStatus.Verified
  | typeof DeletionStatus.PartiallyVerified
  | typeof DeletionStatus.Failed;

export const ResurrectionDisposition = { Detected: "detected" } as const;
export type ResurrectionDisposition =
  (typeof ResurrectionDisposition)[keyof typeof ResurrectionDisposition];

export const AuditAction = {
  OrganizationCreated: "organization.created",
  MemberAdded: "organization.member_added",
  ProjectCreated: "project.created",
  SourceRegistered: "source.registered",
  ConnectorRegistered: "connector.registered",
  ArtifactRecorded: "lineage.artifact_recorded",
  DeletionRequested: "deletion.requested",
  VerificationCompleted: "verification.completed",
  ReceiptIssued: "receipt.issued",
  ResurrectionDetected: "resurrection.detected",
} as const;
export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];
