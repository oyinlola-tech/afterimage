import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("organization API and shared SDK", () => {
  it("creates an owner membership and lists the authenticated user's organizations", async () => {
    const fixture = await createApiFixture(undefined, [
      API_FIXTURE_IDS.createdOrganization,
      API_FIXTURE_IDS.createdOrganizationAudit,
    ]);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => null,
      fetcher: async (input, init) =>
        routeApiRequest(new Request(input, init), "request-organization-01", fixture.dependencies),
    });

    const created = await client.createOrganization({ name: "Synthetic workspace" });
    const listed = await client.listOrganizations();

    expect(created.data).toMatchObject({ name: "Synthetic workspace", role: "owner" });
    expect(listed.data.items.map(({ id }) => id)).toContain(created.data.id);
    expect(fixture.database.memberships.get(`${created.data.id}:synthetic-user-01`)).toMatchObject({
      role: "owner",
      organizationId: created.data.id,
    });
    expect(fixture.database.auditEvents.size).toBe(1);
    expect(fixture.getTransactionOrganizationId()).toBeNull();
  });

  it("rejects unauthenticated organization creation without changing records", async () => {
    const fixture = await createApiFixture();
    const request = new Request("https://api.test/api/v1/organizations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Unauthorized workspace" }),
    });

    const response = await routeApiRequest(request, "request-organization-denied", fixture.dependencies);

    expect(response.status).toBe(401);
    expect(fixture.database.organizations.size).toBe(1);
    expect(fixture.database.auditEvents.size).toBe(0);
    expect(fixture.database.memberships.size).toBe(1);
  });
});
