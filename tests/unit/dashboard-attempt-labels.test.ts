import { describe, expect, it } from "vitest";
import { DeletionAttemptResult } from "../../packages/contracts/src";
import { DASHBOARD_ATTEMPT_RESULT_LABELS } from "../../apps/web/src/constants";

describe("dashboard deletion attempt labels", () => {
  it("distinguishes simulated outcomes from connector reports", () => {
    expect(DASHBOARD_ATTEMPT_RESULT_LABELS[DeletionAttemptResult.SimulatedRetained])
      .toContain("no provider call");
    expect(DASHBOARD_ATTEMPT_RESULT_LABELS[DeletionAttemptResult.SimulatedDeleted])
      .toContain("no provider call");
    expect(DASHBOARD_ATTEMPT_RESULT_LABELS[DeletionAttemptResult.Deleted])
      .toBe("Connector reported deleted");
  });
});
