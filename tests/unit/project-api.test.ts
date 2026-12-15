import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { createMemoryDatabase } from "../../src/databases";
import { Role, SystemKind } from "../../src/enums";
import type { UnitOfWork } from "../../src/interfaces";
import { createMemoryRepositories, createMemoryUnitOfWork } from "../../src/repositories";
import { routeApiRequest } from "../../src/routes";

const organizationId = "10000000-0000-4000-8000-000000000101";
const projectId = "10000000-0000-4000-8000-000000000102";

async function createProjectApiFixture(role: Role) {
  const database = createMemoryDatabase();
  const repositories = createMemoryRepositories(database);
  await repositories.organizations.insert({ id: organizationId, name: "Synthetic organization", createdAt: "2026-01-01T00:00:00.000Z" });
  await repositories.memberships.upsert({ organizationId, userId: "synthetic-user-01", role, createdAt: "2026-01-01T00:00:00.000Z" });
  await repositories.projects.insert({ id: projectId, organizationId, name: "Existing project", description: "Fixture", createdAt: "2026-01-01T00:00:00.000Z" });
  await repositories.connectors.insert({
    id: "10000000-0000-4000-8000-000000000103",
    organizationId,
    projectId,
    name: "Synthetic connector",
    systemKind: SystemKind.ObjectStore,
    endpointRef: "fixture/store",
    createdAt: "2026-01-01T00:00:00.000Z",
  });
  let nextId = 0;
  let lastOrganizationId: string | null = null;
  const unitOfWork: UnitOfWork = {
    transaction(tenantId, work) {
      lastOrganizationId = tenantId;
      return createMemoryUnitOfWork(database).transaction(tenantId, work);
    },
  };
  return {
    database,
    repositories,
    getLastOrganizationId: () => lastOrganizationId,
    dependencies: {
      authenticator: { authenticate: async (token: string | null) => token === "synthetic-token" ? { userId: "synthetic-user-01" } : null },
      memberships: repositories.memberships,
      unitOfWork,
      ids: { next: () => `10000000-0000-4000-8000-${String(200 + nextId++).padStart(12, "0")}` },
      clock: { now: () => new Date("2026-01-02T00:00:00.000Z") },
    },
  };
}

describe("project API and shared SDK", () => {
  it("creates and lists projects for an authenticated administrator", async () => {
    const fixture = await createProjectApiFixture(Role.Admin);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => organizationId,
      fetcher: async (input, init) => routeApiRequest(new Request(input, init), "request-project-01", fixture.dependencies),
    });

    const created = await client.createProject({ name: "Synthetic processing pipeline" });
    const listed = await client.listProjects({ limit: 10 });

    expect(created.data).toMatchObject({ name: "Synthetic processing pipeline", description: "" });
    expect(listed.data.total).toBe(2);
    expect(listed.data.items.map((project) => project.name)).toContain("Synthetic processing pipeline");
    expect(fixture.database.auditEvents.size).toBe(1);
    expect(fixture.getLastOrganizationId()).toBe(organizationId);
  });

  it("rejects project creation by an operator without project-management permission", async () => {
    const fixture = await createProjectApiFixture(Role.Operator);
    const request = new Request("https://api.test/api/v1/projects", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": organizationId,
        "content-type": "application/json",
      },
      body: JSON.stringify({ name: "Unauthorized synthetic project" }),
    });

    const response = await routeApiRequest(request, "request-project-denied-01", fixture.dependencies);

    expect(response.status).toBe(403);
    expect(fixture.database.projects.size).toBe(1);
    expect(fixture.database.auditEvents.size).toBe(0);
  });
});
