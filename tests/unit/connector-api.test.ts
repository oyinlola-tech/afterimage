import { describe, expect, it } from "vitest";
import { AfterimageClient } from "../../packages/sdk/src";
import { ConnectorCapability, Role, SystemKind } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("connector inventory API and shared SDK", () => {
  it("registers and lists connector references within the selected tenant", async () => {
    const fixture = await createApiFixture(Role.Admin);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      requestId: () => "request-connector-01",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => API_FIXTURE_IDS.organization,
      fetcher: async (input, init) => routeApiRequest(
        new Request(input, init),
        "request-connector-01",
        fixture.dependencies,
      ),
    });

    const created = await client.registerConnector({
      projectId: API_FIXTURE_IDS.project,
      name: "Synthetic vector index",
      systemKind: SystemKind.VectorIndex,
      endpointRef: "fixture/vector-index",
      capabilities: Object.values(ConnectorCapability),
    });
    const listed = await client.listConnectors({ projectId: API_FIXTURE_IDS.project });

    expect(created.data).toMatchObject({
      name: "Synthetic vector index",
      systemKind: SystemKind.VectorIndex,
      endpointRef: "fixture/vector-index",
      capabilities: Object.values(ConnectorCapability),
    });
    expect(listed.data.items).toHaveLength(2);
    expect(fixture.database.auditEvents.size).toBe(1);
    expect(fixture.getTransactionOrganizationId()).toBe(API_FIXTURE_IDS.organization);
  });

  it("rejects connector registration without connector-management permission", async () => {
    const fixture = await createApiFixture(Role.Operator);
    const request = new Request("https://api.test/api/v1/connectors", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        projectId: API_FIXTURE_IDS.project,
        name: "Unauthorized synthetic connector",
        systemKind: SystemKind.VectorIndex,
        endpointRef: "fixture/unauthorized",
      }),
    });

    const response = await routeApiRequest(request, "request-connector-denied-01", fixture.dependencies);

    expect(response.status).toBe(403);
    expect(fixture.database.connectors.size).toBe(1);
    expect(fixture.database.auditEvents.size).toBe(0);
  });
});
