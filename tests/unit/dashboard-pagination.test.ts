import { describe, expect, it } from "vitest";
import { getPaginationRange } from "../../apps/web/src/dashboard/pagination.utils";

describe("dashboard pagination ranges", () => {
  it("shows an empty range for an empty collection", () => {
    expect(getPaginationRange(0, 50, 0)).toEqual({ start: 0, end: 0, total: 0 });
  });

  it("caps the final page at the total record count", () => {
    expect(getPaginationRange(51, 50, 50)).toEqual({ start: 51, end: 51, total: 51 });
  });

  it("keeps ranges bounded if a list shrinks between reads", () => {
    expect(getPaginationRange(12, 50, 50)).toEqual({ start: 12, end: 12, total: 12 });
  });
});
