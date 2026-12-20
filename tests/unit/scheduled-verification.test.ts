import { describe, expect, it } from "vitest";
import { Role } from "../../src/enums";
import { runScheduledVerification } from "../../src/jobs";
import { API_FIXTURE_IDS, createApiFixture } from "./fixtures";

describe("scheduled verification", () => {
  it("rejects a subject without verification permission", async () => {
    const fixture = await createApiFixture(Role.Auditor);
    await expect(runScheduledVerification({
      organizationId: API_FIXTURE_IDS.organization,
      deletionId: API_FIXTURE_IDS.deletion,
      actorSubject: "synthetic-user-01",
    }, fixture.dependencies)).rejects.toMatchObject({ code: "forbidden" });
  });

  it("rejects a subject outside the organization", async () => {
    const fixture = await createApiFixture(Role.Admin);
    await expect(runScheduledVerification({
      organizationId: API_FIXTURE_IDS.organization,
      deletionId: API_FIXTURE_IDS.deletion,
      actorSubject: "other-subject",
    }, fixture.dependencies)).rejects.toMatchObject({ code: "forbidden" });
  });
});
