import type {
  Artifact,
  AuditEvent,
  Connector,
  Deletion,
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
import type { Authenticator, Clock, IdGenerator } from "./ports";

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

export type FeatureRouteDependencies = {
  authenticator: Authenticator;
  memberships: MembershipRepository;
  unitOfWork: CatalogUnitOfWork;
  deletionUnitOfWork: DeletionUnitOfWork;
  ids: IdGenerator;
  clock: Clock;
};

export interface Repositories {
  organizations: OrganizationRepository;
  memberships: MembershipRepository;
  projects: TenantRepository<Project>;
  sources: TenantRepository<Source>;
  connectors: TenantRepository<Connector>;
  artifacts: TenantRepository<Artifact>;
  deletions: TenantRepository<Deletion>;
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
  sources: Pick<TenantRepository<Source>, "findById">;
  artifacts: Pick<TenantRepository<Artifact>, "findAll">;
  deletions: Pick<TenantRepository<Deletion>, "insert" | "findById" | "findAll">;
  tombstones: Pick<TenantRepository<Tombstone>, "insert" | "findAll">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface DeletionUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: DeletionRepositories) => Promise<T>,
  ): Promise<T>;
}

export type CatalogRepositories = {
  projects: Pick<TenantRepository<Project>, "insert" | "findById" | "list">;
  sources: Pick<TenantRepository<Source>, "insert" | "findAll" | "list">;
  connectors: Pick<TenantRepository<Connector>, "insert" | "findById" | "list">;
  artifacts: Pick<TenantRepository<Artifact>, "insert" | "findAll">;
  auditEvents: Pick<TenantRepository<AuditEvent>, "insert">;
};

export interface CatalogUnitOfWork {
  transaction<T>(
    organizationId: string,
    work: (repositories: CatalogRepositories) => Promise<T>,
  ): Promise<T>;
}
