import { createMemoryDatabase } from "../../../src/databases";
import { ConnectorCapability, ObservationOutcome, Role, RuntimeEnvironment, SystemKind } from "../../../src/enums";
import { createLocalSimulationDeletionRegistry } from "../../../src/connectors";
import type { Repositories, UnitOfWork } from "../../../src/interfaces";
import { createLocalHmacSigner, sha256Hasher } from "../../../src/lib";
import {
  createMemoryOrganizationUnitOfWork,
  createMemoryRepositories,
  createMemoryUnitOfWork,
} from "../../../src/repositories";

export const API_FIXTURE_IDS = {
  organization: "10000000-0000-4000-8000-000000000101",
  project: "10000000-0000-4000-8000-000000000102",
  connector: "10000000-0000-4000-8000-000000000103",
  source: "10000000-0000-4000-8000-000000000104",
  audit: "10000000-0000-4000-8000-000000000105",
  artifact: "10000000-0000-4000-8000-000000000106",
  artifactAudit: "10000000-0000-4000-8000-000000000107",
  deletion: "10000000-0000-4000-8000-000000000108",
  tombstone: "10000000-0000-4000-8000-000000000109",
  deletionAudit: "10000000-0000-4000-8000-000000000110",
  resurrection: "10000000-0000-4000-8000-000000000111",
  resurrectionAudit: "10000000-0000-4000-8000-000000000112",
  receipt: "10000000-0000-4000-8000-000000000113",
  receiptAudit: "10000000-0000-4000-8000-000000000114",
  executionSourceAttempt: "10000000-0000-4000-8000-000000000115",
  executionArtifactAttempt: "10000000-0000-4000-8000-000000000116",
  executionAudit: "10000000-0000-4000-8000-000000000117",
  retrySourceAttempt: "10000000-0000-4000-8000-000000000118",
  retryArtifactAttempt: "10000000-0000-4000-8000-000000000119",
  retryAudit: "10000000-0000-4000-8000-000000000120",
  simulationConnector: "10000000-0000-4000-8000-000000000121",
  simulationArtifact: "10000000-0000-4000-8000-000000000122",
  createdOrganization: "10000000-0000-4000-8000-000000000123",
  createdOrganizationAudit: "10000000-0000-4000-8000-000000000124",
  tombstoneOlder: "10000000-0000-4000-8000-000000000125",
  tombstoneNewer: "10000000-0000-4000-8000-000000000126",
} as const;

export async function createApiFixture(
  role: Role = Role.Operator,
  generatedIds: readonly string[] = [API_FIXTURE_IDS.source, API_FIXTURE_IDS.audit],
) {
  const database = createMemoryDatabase();
  const repositories = createMemoryRepositories(database);
  await repositories.organizations.insert({
    id: API_FIXTURE_IDS.organization,
    name: "Synthetic organization",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  await repositories.memberships.upsert({
    organizationId: API_FIXTURE_IDS.organization,
    userId: "synthetic-user-01",
    role,
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  await repositories.projects.insert({
    id: API_FIXTURE_IDS.project,
    organizationId: API_FIXTURE_IDS.organization,
    name: "Synthetic project",
    description: "Test fixture",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  await repositories.connectors.insert({
    id: API_FIXTURE_IDS.connector,
    organizationId: API_FIXTURE_IDS.organization,
    projectId: API_FIXTURE_IDS.project,
    name: "Synthetic connector",
    systemKind: SystemKind.ObjectStore,
    endpointRef: "fixture/source-store",
    capabilities: [ConnectorCapability.Delete],
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  let nextId = 0;
  let transactionOrganizationId: string | null = null;
  const publishedDeletionJobs: { organizationId: string; jobId: string }[] = [];
  const memoryUnitOfWork = createMemoryUnitOfWork(database);
  const unitOfWork: UnitOfWork = {
    transaction<T>(organizationId: string, work: (repositories: Repositories) => Promise<T>) {
      transactionOrganizationId = organizationId;
      return memoryUnitOfWork.transaction(organizationId, work);
    },
  };
  return {
    database,
    repositories,
    publishedDeletionJobs,
    getTransactionOrganizationId: () => transactionOrganizationId,
    dependencies: {
      authenticator: {
        authenticate: async (credential: string | null) =>
          credential === "synthetic-token" ? { userId: "synthetic-user-01" } : null,
      },
      memberships: repositories.memberships,
      organizationUnitOfWork: createMemoryOrganizationUnitOfWork(database),
      unitOfWork,
      deletionUnitOfWork: unitOfWork,
      deletionExecutionUnitOfWork: unitOfWork,
      deletionConnectors: createLocalSimulationDeletionRegistry(RuntimeEnvironment.Test),
      deletionJobPublisher: {
        async publish(messages) {
          publishedDeletionJobs.push(...messages);
        },
      },
      sourceProbe: { observe: async () => ObservationOutcome.Unreachable },
      connectorProbe: { observe: async () => ObservationOutcome.Unreachable },
      resurrectionUnitOfWork: unitOfWork,
      verificationUnitOfWork: unitOfWork,
      receiptUnitOfWork: unitOfWork,
      hasher: sha256Hasher,
      signer: createLocalHmacSigner("synthetic-test-key", "synthetic-test-secret-000000000000000000000000"),
      ids: {
        next: () => {
          const id = generatedIds[nextId];
          nextId += 1;
          return id ?? `10000000-0000-4000-8000-${String(106 + nextId).padStart(12, "0")}`;
        },
      },
      clock: { now: () => new Date("2026-01-02T00:00:00.000Z") },
    },
  };
}
