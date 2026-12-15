import { describe, expect, it } from "vitest";
import { isAllowedOutbound, outboundHref } from "../../apps/web/src/lib/outbound";

describe("outbound links", () => {
  it("routes repository links through the redirect page", () => {
    const url = "https://github.com/oyinlola-tech/afterimage/blob/main/README.md";
    expect(outboundHref(url)).toBe(`/redirect?to=${encodeURIComponent(url)}`);
  });

  it("rejects other hosts, look-alike paths and non-https schemes", () => {
    expect(isAllowedOutbound("https://example.com")).toBe(false);
    expect(isAllowedOutbound("https://github.com/oyinlola-tech/afterimage-evil")).toBe(false);
    expect(isAllowedOutbound("http://github.com/oyinlola-tech/afterimage")).toBe(false);
    expect(isAllowedOutbound("javascript:alert(1)")).toBe(false);
  });
});
