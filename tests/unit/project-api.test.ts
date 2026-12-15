import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

const { organization: organizationId } = API_FIXTURE_IDS;

describe("project API and shared SDK", () => {
  it("creates and lists projects for an authenticated administrator", async () => {
    const fixture = await createApiFixture(Role.Admin);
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
    expect(fixture.getTransactionOrganizationId()).toBe(organizationId);
  });

  it("rejects project creation by an operator without project-management permission", async () => {
    const fixture = await createApiFixture();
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
