import { describe, expect, it } from "vitest";
import { confirmDestructiveAction } from "../../apps/cli/src/lib/confirmDestructiveAction";

describe("CLI destructive action confirmation", () => {
  it("requires explicit confirmation when no interactive terminal is available", async () => {
    await expect(confirmDestructiveAction("Delete synthetic record?", false, false))
      .rejects.toThrow("Refusing deletion without an interactive confirmation; pass --yes to confirm");
  });

  it("accepts the explicit automation confirmation without a terminal", async () => {
    await expect(confirmDestructiveAction("Delete synthetic record?", true, false)).resolves.toBeUndefined();
  });
});
