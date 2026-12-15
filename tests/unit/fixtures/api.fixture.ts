import { createMemoryDatabase } from "../../../src/databases";
import { Role, SystemKind } from "../../../src/enums";
import type { Repositories, UnitOfWork } from "../../../src/interfaces";
import { createMemoryRepositories, createMemoryUnitOfWork } from "../../../src/repositories";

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
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  let nextId = 0;
  let transactionOrganizationId: string | null = null;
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
    getTransactionOrganizationId: () => transactionOrganizationId,
    dependencies: {
      authenticator: {
        authenticate: async (credential: string | null) =>
          credential === "synthetic-token" ? { userId: "synthetic-user-01" } : null,
      },
      memberships: repositories.memberships,
      unitOfWork,
      deletionUnitOfWork: unitOfWork,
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
