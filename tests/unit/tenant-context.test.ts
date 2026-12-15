import { describe, expect, it } from "vitest";
import { createMemoryDatabase } from "../../src/databases";
import { Role } from "../../src/enums";
import { createMemoryRepositories } from "../../src/repositories";
import { resolveTenantContextMiddleware } from "../../src/middlewares";

const organizationId = "10000000-0000-4000-8000-000000000001";

describe("resolveTenantContextMiddleware", () => {
  it("derives tenant role from authenticated membership, not request data", async () => {
    const repositories = createMemoryRepositories(createMemoryDatabase());
    await repositories.memberships.upsert({
      organizationId,
      userId: "user-synthetic-01",
      role: Role.Auditor,
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const context = await resolveTenantContextMiddleware(new Headers({
      authorization: "Bearer synthetic-token",
      "x-afterimage-organization": organizationId,
      "x-afterimage-role": Role.Owner,
    }), {
      authenticator: { authenticate: async (credential) =>
        credential === "synthetic-token" ? { userId: "user-synthetic-01" } : null },
      memberships: repositories.memberships,
      ids: { next: () => "request-synthetic-generated" },
    });
    expect(context).toEqual({
      organizationId,
      actorId: "user-synthetic-01",
      role: Role.Auditor,
      requestId: "request-synthetic-generated",
    });
  });

  it("rejects an organization selection without a matching membership", async () => {
    const repositories = createMemoryRepositories(createMemoryDatabase());
    await expect(resolveTenantContextMiddleware(new Headers({
      authorization: "Bearer synthetic-token",
      "x-afterimage-organization": organizationId,
    }), {
      authenticator: { authenticate: async () => ({ userId: "user-synthetic-02" }) },
      memberships: repositories.memberships,
      ids: { next: () => "request-synthetic-generated" },
    })).rejects.toMatchObject({ code: "forbidden" });
  });

  it("rejects missing authentication before tenant resolution", async () => {
    const repositories = createMemoryRepositories(createMemoryDatabase());
    await expect(resolveTenantContextMiddleware(new Headers(), {
      authenticator: { authenticate: async () => null },
      memberships: repositories.memberships,
      ids: { next: () => "request-synthetic-generated" },
    })).rejects.toMatchObject({ code: "unauthenticated" });
  });
});
