import { describe, expect, it } from "vitest";
import { ConnectorHealth, Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("connector health API", () => {
  it("checks only a connector belonging to the authenticated organization", async () => {
    const fixture = await createApiFixture(Role.Operator);
    let checked = false;
    const dependencies = {
      ...fixture.dependencies,
      connectorHealth: {
        async check(organizationId: string) {
          checked = organizationId === API_FIXTURE_IDS.organization;
          return ConnectorHealth.Unsupported;
        },
      },
    };
    const response = await routeApiRequest(new Request("https://api.test/api/v1/connector-health", {
      method: "POST",
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
        "content-type": "application/json",
      },
      body: JSON.stringify({ connectorId: API_FIXTURE_IDS.connector }),
    }), "health", dependencies);
    expect(response.status).toBe(200);
    expect(checked).toBe(true);
    expect(await response.json()).toMatchObject({ data: { status: ConnectorHealth.Unsupported } });
  });
});
