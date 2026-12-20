import type {
  Artifact,
  AuditEvent,
  Connector,
  Deletion,
  DeletionAttempt,
  DeletionJob,
  Membership,
  Organization,
  Project,
  Receipt,
  ResurrectionEvent,
  Source,
  Tombstone,
  VerificationRun,
} from "../models";

export type MemoryDatabase = {
  organizations: Map<string, Organization>;
  memberships: Map<string, Membership>;
  projects: Map<string, Project>;
  sources: Map<string, Source>;
  connectors: Map<string, Connector>;
  artifacts: Map<string, Artifact>;
  controlledVectors: Map<string, number[]>;
  deletions: Map<string, Deletion>;
  deletionAttempts: Map<string, DeletionAttempt>;
  deletionJobs: Map<string, DeletionJob>;
  tombstones: Map<string, Tombstone>;
  verificationRuns: Map<string, VerificationRun>;
  resurrectionEvents: Map<string, ResurrectionEvent>;
  receipts: Map<string, Receipt>;
  auditEvents: Map<string, AuditEvent>;
};

export function createMemoryDatabase(): MemoryDatabase {
  return {
    organizations: new Map(),
    memberships: new Map(),
    projects: new Map(),
    sources: new Map(),
    connectors: new Map(),
    artifacts: new Map(),
    controlledVectors: new Map(),
    deletions: new Map(),
    deletionAttempts: new Map(),
    deletionJobs: new Map(),
    tombstones: new Map(),
    verificationRuns: new Map(),
    resurrectionEvents: new Map(),
    receipts: new Map(),
    auditEvents: new Map(),
  };
}

export function snapshotMemoryDatabase(database: MemoryDatabase): MemoryDatabase {
  const copy = <T>(table: Map<string, T>) =>
    new Map([...table].map(([key, value]) => [key, structuredClone(value)]));
  return {
    organizations: copy(database.organizations),
    memberships: copy(database.memberships),
    projects: copy(database.projects),
    sources: copy(database.sources),
    connectors: copy(database.connectors),
    artifacts: copy(database.artifacts),
    controlledVectors: copy(database.controlledVectors),
    deletions: copy(database.deletions),
    deletionAttempts: copy(database.deletionAttempts),
    deletionJobs: copy(database.deletionJobs),
    tombstones: copy(database.tombstones),
    verificationRuns: copy(database.verificationRuns),
    resurrectionEvents: copy(database.resurrectionEvents),
    receipts: copy(database.receipts),
    auditEvents: copy(database.auditEvents),
  };
}

export function restoreMemoryDatabase(target: MemoryDatabase, source: MemoryDatabase): void {
  for (const key of Object.keys(source) as (keyof MemoryDatabase)[]) {
    const table = target[key] as Map<string, unknown>;
    table.clear();
    for (const [id, value] of source[key] as Map<string, unknown>) table.set(id, value);
  }
}
