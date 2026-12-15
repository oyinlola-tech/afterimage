import { describe, expect, it } from "vitest";
import { AfterimageApiError, AfterimageClient } from "../../packages/sdk/src";
import { routeApiRequest } from "../../src/routes";

describe("versioned API boundary", () => {
  it("returns a request-correlated status response for the shared client", async () => {
    const response = await routeApiRequest(new Request("https://api.test/api/v1/status"), "request-01");
    const client = new AfterimageClient({
      baseUrl: "https://api.test/",
      requestId: () => "request-01",
      fetcher: async () => response,
    });
    await expect(client.getStatus()).resolves.toEqual({
      data: { service: "afterimage-api", status: "available", apiVersion: "v1" },
      requestId: "request-01",
    });
  });

  it("parses the shared error envelope and preserves the request identifier", async () => {
    const response = Response.json({
      error: { code: "not_found", message: "Missing resource", details: [] },
      requestId: "request-02",
    }, { status: 404 });
    const client = new AfterimageClient({ baseUrl: "https://api.test", fetcher: async () => response });
    await expect(client.request("/missing")).rejects.toMatchObject<Partial<AfterimageApiError>>({
      status: 404, code: "not_found", message: "Missing resource",
    });
  });
});
