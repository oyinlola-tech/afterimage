import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { AuditAction, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("audit API and shared SDK", () => {
  it("lists tenant audit events newest first for auditors", async () => {
    const fixture = await createApiFixture(Role.Auditor);
    fixture.database.auditEvents.set(API_FIXTURE_IDS.audit, {
      id: API_FIXTURE_IDS.audit,
      organizationId: API_FIXTURE_IDS.organization,
      action: AuditAction.ProjectCreated,
      actorId: "synthetic-user-01",
      subjectId: API_FIXTURE_IDS.project,
      requestId: "request-audit-event-01",
      occurredAt: "2026-01-02T00:00:00.000Z",
    });
    fixture.database.auditEvents.set(API_FIXTURE_IDS.createdOrganizationAudit, {
      id: API_FIXTURE_IDS.createdOrganizationAudit,
      organizationId: API_FIXTURE_IDS.organization,
      action: AuditAction.SourceRegistered,
      actorId: "synthetic-user-01",
      subjectId: API_FIXTURE_IDS.source,
      requestId: "request-audit-event-older",
      occurredAt: "2026-01-01T00:00:00.000Z",
    });
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) =>
        routeApiRequest(new Request(input, init), "request-audit-list-01", fixture.dependencies),
    });

    const page = await client.listAuditEvents({ limit: 1, offset: 0 });

    expect(page.data).toMatchObject({ total: 2, limit: 1, offset: 0 });
    expect(page.data.items[0]).toMatchObject({
      id: API_FIXTURE_IDS.audit,
      action: AuditAction.ProjectCreated,
      actorId: "synthetic-user-01",
      subjectId: API_FIXTURE_IDS.project,
      requestId: "request-audit-event-01",
    });
  });

  it("denies audit access to an operator without audit-read permission", async () => {
    const fixture = await createApiFixture(Role.Operator);
    const request = new Request("https://api.test/api/v1/audit-events", {
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
      },
    });

    const response = await routeApiRequest(request, "request-audit-denied-01", fixture.dependencies);

    expect(response.status).toBe(403);
  });
});
