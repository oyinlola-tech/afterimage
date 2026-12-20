import { describe, expect, it } from "vitest";
import { Role } from "../../src/enums";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("project inspection", () => {
  it("returns the selected organization's project", async () => {
    const fixture = await createApiFixture(Role.Auditor);
    const response = await routeApiRequest(new Request(
      `https://api.test/api/v1/projects?projectId=${API_FIXTURE_IDS.project}`,
      { headers: { authorization: "Bearer synthetic-token", "x-afterimage-organization": API_FIXTURE_IDS.organization } },
    ), "project-inspect", fixture.dependencies);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ data: { id: API_FIXTURE_IDS.project } });
  });
});
