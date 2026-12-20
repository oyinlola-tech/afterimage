import { describe, expect, it } from "vitest";
import { rankControlledVectors } from "../../src/connectors";

describe("controlled vector ranking", () => {
  it("ranks by cosine similarity with deterministic ties", () => {
    expect(rankControlledVectors([1, 0], [
      { locator: "b", embedding: [2, 0] },
      { locator: "a", embedding: [1, 0] },
      { locator: "c", embedding: [0, 1] },
      { locator: "invalid", embedding: [0, 0] },
    ], 2).map(({ locator }) => locator)).toEqual(["a", "b"]);
  });

  it("rejects invalid queries and limits", () => {
    expect(() => rankControlledVectors([0], [], 1)).toThrow(RangeError);
    expect(() => rankControlledVectors([NaN], [], 1)).toThrow(RangeError);
    expect(() => rankControlledVectors([1], [], 0)).toThrow(RangeError);
  });
});
