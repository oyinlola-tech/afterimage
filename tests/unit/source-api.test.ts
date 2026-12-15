import { describe, expect, it } from "vitest";
import { Role, SystemKind } from "../../src/enums";
import { createMemoryDatabase } from "../../src/databases";
import { createMemoryRepositories, createMemoryUnitOfWork } from "../../src/repositories";
import type { UnitOfWork } from "../../src/interfaces";
import { AfterimageClient } from "../../packages/sdk/src";
import { routeApiRequest } from "../../src/routes";

const ids = {
  organization: "10000000-0000-4000-8000-000000000101",
  project: "10000000-0000-4000-8000-000000000102",
  connector: "10000000-0000-4000-8000-000000000103",
  source: "10000000-0000-4000-8000-000000000104",
  audit: "10000000-0000-4000-8000-000000000105",
};

async function createDependencies() {
  const database = createMemoryDatabase();
  const repositories = createMemoryRepositories(database);
  await repositories.organizations.insert({
    id: ids.organization,
    name: "Synthetic organization",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  await repositories.memberships.upsert({
    organizationId: ids.organization,
    userId: "synthetic-user-01",
    role: Role.Operator,
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  await repositories.projects.insert({
    id: ids.project,
    organizationId: ids.organization,
    name: "Synthetic project",
    description: "Test fixture",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  await repositories.connectors.insert({
    id: ids.connector,
    organizationId: ids.organization,
    projectId: ids.project,
    name: "Synthetic source connector",
    systemKind: SystemKind.ObjectStore,
    endpointRef: "fixture/source-store",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  let idIndex = 0;
  const generatedIds = [ids.source, ids.audit];
  let transactionOrganizationId: string | null = null;
  const memoryUnitOfWork = createMemoryUnitOfWork(database);
  const unitOfWork: UnitOfWork = {
    transaction<T>(organizationId, work) {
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
      ids: { next: () => generatedIds[idIndex++] ?? ids.audit },
      clock: { now: () => new Date("2026-01-01T00:00:00.000Z") },
    },
  };
}

describe("authenticated source registration API", () => {
  it("registers a source through the shared SDK and returns a safe view", async () => {
    const { database, dependencies, getTransactionOrganizationId } = await createDependencies();
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-source-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => ids.organization,
      fetcher: async (input, init) => {
        const request = new Request(input, init);
        return routeApiRequest(
          request,
          request.headers.get("x-request-id") ?? "missing-request-id",
          dependencies,
        );
      },
    });

    const response = await client.registerSource({
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Synthetic employee source",
      externalRef: "fixture/employee-01",
      fingerprintDigest: "a".repeat(64),
    });

    expect(response.data).toEqual({
      id: ids.source,
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Synthetic employee source",
      externalRef: "fixture/employee-01",
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    expect(response.data).not.toHaveProperty("fingerprintDigest");
    expect(database.sources.size).toBe(1);
    expect(database.auditEvents.size).toBe(1);
    expect(getTransactionOrganizationId()).toBe(ids.organization);
  });

  it("lists tenant sources through the shared SDK with pagination and safe views", async () => {
    const { database, repositories, dependencies, getTransactionOrganizationId } = await createDependencies();
    await repositories.sources.insert({
      id: ids.source,
      organizationId: ids.organization,
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Synthetic employee source",
      externalRef: "fixture/employee-01",
      fingerprintDigest: "a".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    await repositories.sources.insert({
      id: "20000000-0000-4000-8000-000000000104",
      organizationId: "20000000-0000-4000-8000-000000000101",
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Other tenant source",
      externalRef: "fixture/other-tenant",
      fingerprintDigest: "b".repeat(64),
      legalHold: false,
      deletedAt: null,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-source-list-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => ids.organization,
      fetcher: async (input, init) => {
        const request = new Request(input, init);
        return routeApiRequest(request, "request-source-list-01", dependencies);
      },
    });

    const response = await client.listSources({ projectId: ids.project, limit: 10, offset: 0 });

    expect(response.data.total).toBe(1);
    expect(response.data.items[0]).toMatchObject({
      id: ids.source,
      projectId: ids.project,
      externalRef: "fixture/employee-01",
    });
    expect(response.data.items[0]).not.toHaveProperty("fingerprintDigest");
    expect(database.sources.size).toBe(2);
    expect(getTransactionOrganizationId()).toBe(ids.organization);
  });

  it("requires authentication before reading tenant-scoped data", async () => {
    const { dependencies } = await createDependencies();
    const request = new Request("https://api.test/api/v1/sources", {
      method: "POST",
      headers: { "x-afterimage-organization": ids.organization },
      body: JSON.stringify({
        projectId: ids.project,
        connectorId: ids.connector,
        name: "Synthetic source",
        externalRef: "fixture/employee-02",
        fingerprintDigest: "a".repeat(64),
      }),
    });

    const response = await routeApiRequest(request, "request-source-02", dependencies);
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "unauthenticated" },
      requestId: "request-source-02",
    });
  });

  it("does not treat a caller-selected organization as proof of membership", async () => {
    const { database, dependencies } = await createDependencies();
    const request = new Request("https://api.test/api/v1/sources", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": "20000000-0000-4000-8000-000000000101",
      },
      body: JSON.stringify({
        projectId: ids.project,
        connectorId: ids.connector,
        name: "Synthetic source",
        externalRef: "fixture/employee-03",
        fingerprintDigest: "a".repeat(64),
      }),
    });

    const response = await routeApiRequest(request, "request-source-03", dependencies);
    expect(response.status).toBe(403);
    expect(database.sources.size).toBe(0);
  });

  it("rejects a tenant member without source-management permission", async () => {
    const { database, dependencies } = await createDependencies();
    await dependencies.memberships.upsert({
      organizationId: ids.organization,
      userId: "synthetic-user-01",
      role: Role.Auditor,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const request = new Request("https://api.test/api/v1/sources", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": ids.organization,
      },
      body: JSON.stringify({
        projectId: ids.project,
        connectorId: ids.connector,
        name: "Synthetic source",
        externalRef: "fixture/employee-04",
        fingerprintDigest: "a".repeat(64),
      }),
    });

    const response = await routeApiRequest(request, "request-source-04", dependencies);
    expect(response.status).toBe(403);
    expect(database.sources.size).toBe(0);
  });
});
