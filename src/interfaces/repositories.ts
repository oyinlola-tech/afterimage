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
  TenantRecord,
  Tombstone,
  VerificationRun,
} from "../models";
import type { Page, PageRequest } from "../types";
import type {
  Authenticator,
  Clock,
  DeletionConnectorRegistry,
  DeletionJobPublisher,
  ConnectorProbe,
  ConnectorHealthProvider,
  Hasher,
  IdGenerator,
  Signer,
  SourceProbe,
  VectorSearchProvider,
} from "./ports";

export type Filter<T> = Partial<Pick<T, Exclude<keyof T, "organizationId">>>;

export interface TenantRepository<T extends TenantRecord> {
  insert(record: T): Promise<void>;
  update(record: T): Promise<void>;
  findById(organizationId: string, id: string): Promise<T | null>;
  findAll(organizationId: string, filter?: Filter<T>): Promise<T[]>;
  list(organizationId: string, page: PageRequest, filter?: Filter<T>): Promise<Page<T>>;
}

export interface OrganizationRepository {
  insert(organization: Organization): Promise<void>;
  findById(id: string): Promise<Organization | null>;
}

export interface MembershipRepository {
  upsert(membership: Membership): Promise<void>;
  find(organizationId: string, userId: string): Promise<Membership | null>;
  listByOrganization(organizationId: string): Promise<Membership[]>;
}

export type ProjectRepository = TenantRepository<Project> & {
  lockForUpdate(organizationId: string, projectId: string): Promise<boolean>;
};

export type OrganizationMember = { organization: Organization; role: Membership["role"] };

export interface OrganizationUnitOfWork {
  create(organization: Organization, membership: Membership, auditEvent: AuditEvent): Promise<void>;
  listForUser(identitySubject: string): Promise<OrganizationMember[]>;
}

export type FeatureRouteDependencies = {
  vectorSearch?: VectorSearchProvider;
  connectorHealth?: ConnectorHealthProvider;
  authenticator: Authenticator;
  memberships: MembershipRepository;
  unitOfWork: CatalogUnitOfWork;
  deletionUnitOfWork: DeletionUnitOfWork;
  deletionExecutionUnitOfWork?: DeletionExecutionUnitOfWork;
  deletionConnectors?: DeletionConnectorRegistry;
  deletionJobPublisher?: DeletionJobPublisher;
  resurrectionUnitOfWork: ResurrectionUnitOfWork;
  receiptUnitOfWork?: ReceiptUnitOfWork;
  verificationUnitOfWork?: VerificationUnitOfWork;
  sourceProbe?: SourceProbe;
  connectorProbe?: ConnectorProbe;
  hasher?: Hasher;
  signer?: Signer;
  organizationUnitOfWork?: OrganizationUnitOfWork;
  ids: IdGenerator;
  clock: Clock;
};

export interface Repositories {
  controlledVectors: ControlledVectorRepository;
  organizations: OrganizationRepository;
  memberships: MembershipRepository;
  projects: ProjectRepository;
  sources: TenantRepository<Source>;
  connectors: TenantRepository<Connector>;
  artifacts: TenantRepository<Artifact>;
  deletions: TenantRepository<Deletion>;
  deletionAttempts: TenantRepository<DeletionAttempt>;
  deletionJobs: DeletionExecutionRepositories["deletionJobs"];
  tombstones: TenantRepository<Tombstone>;
  verificationRuns: TenantRepository<VerificationRun>;
  resurrectionEvents: TenantRepository<ResurrectionEvent>;
  receipts: TenantRepository<Receipt>;
  auditEvents: TenantRepository<AuditEvent>;
}

export interface UnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: Repositories) => Promise<T>,
  ): Promise<T>;
}

export type DeletionRepositories = {
  projects: Pick<ProjectRepository, "findById" | "lockForUpdate">;
  sources: Pick<TenantRepository<Source>, "findById">;
  artifacts: Pick<TenantRepository<Artifact>, "findAll">;
  deletions: Pick<TenantRepository<Deletion>, "insert" | "findById" | "findAll" | "list">;
  tombstones: Pick<TenantRepository<Tombstone>, "insert" | "findAll" | "list">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface DeletionUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: DeletionRepositories) => Promise<T>,
  ): Promise<T>;
}

export type DeletionExecutionRepositories = {
  lockDeletion?(organizationId: string, deletionId: string): Promise<void>;
  deletions: Pick<TenantRepository<Deletion>, "findById" | "update">;
  sources: Pick<TenantRepository<Source>, "findAll">;
  artifacts: Pick<TenantRepository<Artifact>, "findAll">;
  connectors: Pick<TenantRepository<Connector>, "findById">;
  deletionAttempts: Pick<TenantRepository<DeletionAttempt>, "insert" | "update" | "findAll">;
  deletionJobs: {
    insert(job: DeletionJob): Promise<void>;
    claim(organizationId: string, jobId: string, startedAt: string, leaseExpiredAt: string): Promise<DeletionJob | null>;
    complete(organizationId: string, jobId: string, completedAt: string): Promise<void>;
    release(organizationId: string, jobId: string, startedAt: string): Promise<void>;
    fail(organizationId: string, jobId: string, completedAt: string): Promise<void>;
    findById(organizationId: string, jobId: string): Promise<DeletionJob | null>;
    findByAttemptId(organizationId: string, attemptId: string): Promise<DeletionJob | null>;
  };
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface DeletionExecutionUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: DeletionExecutionRepositories) => Promise<T>,
  ): Promise<T>;
}

export type ResurrectionRepositories = {
  projects: Pick<TenantRepository<Project>, "findById">;
  tombstones: Pick<TenantRepository<Tombstone>, "findAll">;
  resurrectionEvents: Pick<TenantRepository<ResurrectionEvent>, "insert" | "update" | "findById" | "list">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface ResurrectionUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: ResurrectionRepositories) => Promise<T>,
  ): Promise<T>;
}

export type ReceiptRepositories = {
  lockDeletion?(organizationId: string, deletionId: string): Promise<void>;
  deletions: Pick<TenantRepository<Deletion>, "findById">;
  connectors: Pick<TenantRepository<Connector>, "findAll">;
  deletionAttempts: Pick<TenantRepository<DeletionAttempt>, "findAll">;
  verificationRuns: Pick<TenantRepository<VerificationRun>, "findAll">;
  receipts: Pick<TenantRepository<Receipt>, "insert" | "findById" | "findAll">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface ReceiptUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: ReceiptRepositories) => Promise<T>,
  ): Promise<T>;
}

export type VerificationRepositories = {
  projects: Pick<ProjectRepository, "findById">;
  deletions: Pick<TenantRepository<Deletion>, "findById" | "update">;
  sources: Pick<TenantRepository<Source>, "findAll">;
  artifacts: Pick<TenantRepository<Artifact>, "findAll">;
  connectors: Pick<TenantRepository<Connector>, "findById">;
  verificationRuns: Pick<TenantRepository<VerificationRun>, "insert" | "findById" | "list">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface VerificationUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: VerificationRepositories) => Promise<T>,
  ): Promise<T>;
}

export type ControlledVectorRepository = {
  insert(organizationId: string, projectId: string, connectorId: string, locator: string, embedding: number[]): Promise<void>;
};

export type CatalogRepositories = {
  controlledVectors: ControlledVectorRepository;
  projects: Pick<ProjectRepository, "insert" | "findById" | "list" | "lockForUpdate">;
  sources: Pick<TenantRepository<Source>, "insert" | "update" | "findById" | "findAll" | "list">;
  connectors: Pick<TenantRepository<Connector>, "insert" | "findById" | "list">;
  artifacts: Pick<TenantRepository<Artifact>, "insert" | "findAll">;
  tombstones: Pick<TenantRepository<Tombstone>, "findAll">;
  resurrectionEvents: Pick<TenantRepository<ResurrectionEvent>, "insert">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert" | "list">;
};

export interface CatalogUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: CatalogRepositories) => Promise<T>,
  ): Promise<T>;
}
