import { describe, expect, it } from "vitest";
import { CONTROLLED_RETRIEVAL_ENDPOINT } from "../../packages/contracts/src";
import { ConnectorCapability, Role, SystemKind } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("controlled vector search API", () => {
  it("uses the authenticated tenant's connector and returns ranked results", async () => {
    const fixture = await createApiFixture(Role.Operator);
    await fixture.repositories.connectors.insert({
      id: API_FIXTURE_IDS.simulationConnector,
      organizationId: API_FIXTURE_IDS.organization,
      projectId: API_FIXTURE_IDS.project,
      name: "Synthetic vector index",
      systemKind: SystemKind.VectorIndex,
      endpointRef: CONTROLLED_RETRIEVAL_ENDPOINT,
      capabilities: [ConnectorCapability.Verify],
      createdAt: "2026-01-01T00:00:00.000Z",
    });
    const dependencies = {
      ...fixture.dependencies,
      vectorSearch: {
        async search(organizationId: string) {
          expect(organizationId).toBe(API_FIXTURE_IDS.organization);
          return [{ locator: "synthetic/vector", score: 1 }];
        },
      },
    };
    const response = await routeApiRequest(new Request("https://api.test/api/v1/vector-search", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
        "content-type": "application/json",
      },
      body: JSON.stringify({ connectorId: API_FIXTURE_IDS.simulationConnector, embedding: [1, 0] }),
    }), "vector-search", dependencies);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: [{ locator: "synthetic/vector", score: 1 }] });
  });
});
