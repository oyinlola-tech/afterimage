import { describe, expect, it } from "vitest";
import { Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("identity API", () => {
  it("returns the authenticated membership", async () => {
    const fixture = await createApiFixture(Role.Admin);
    const response = await routeApiRequest(new Request("https://api.test/api/v1/identity", {
      headers: {
        authorization: "Bearer synthetic-token",
        "x-afterimage-organization": API_FIXTURE_IDS.organization,
      },
    }), "identity", fixture.dependencies);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: { subject: "synthetic-user-01", organizationId: API_FIXTURE_IDS.organization, role: Role.Admin },
    });
  });
});
