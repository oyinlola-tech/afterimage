import { describe, expect, it } from "vitest";
import { API_METHODS } from "@afterimage/contracts";
import { applyApiCors } from "../../src/apis/cors";

const allowedOrigins = ["http://localhost:3000"];

describe("API browser origin policy", () => {
  it("adds an exact allowed origin to API responses", async () => {
    const request = new Request("http://127.0.0.1:4000/api/v1/status", {
      headers: { origin: allowedOrigins[0] },
    });
    const response = applyApiCors(request, Response.json({ ok: true }), "request-01", allowedOrigins);
    expect(response.headers.get("access-control-allow-origin")).toBe(allowedOrigins[0]);
    expect(response.headers.get("vary")).toBe("Origin");
  });

  it("does not grant an origin that is absent from the allowlist", () => {
    const request = new Request("http://127.0.0.1:4000/api/v1/status", {
      headers: { origin: "https://unknown.example" },
    });
    const response = applyApiCors(request, Response.json({ ok: true }), "request-02", allowedOrigins);
    expect(response.headers.has("access-control-allow-origin")).toBe(false);
  });

  it("allows only requested headers and API methods in a preflight", async () => {
    const request = new Request("http://127.0.0.1:4000/api/v1/projects", {
      method: API_METHODS.Options,
      headers: {
        origin: allowedOrigins[0],
        "access-control-request-method": API_METHODS.Post,
        "access-control-request-headers": "authorization, content-type, x-afterimage-organization",
      },
    });
    const response = applyApiCors(request, new Response(null), "request-03", allowedOrigins);
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-methods")).toContain(API_METHODS.Post);
    expect(response.headers.get("access-control-allow-headers")).toContain("authorization");
  });

  it("allows preflight for administrator-managed legal-hold updates", async () => {
    const request = new Request("http://127.0.0.1:4000/api/v1/sources/legal-hold", {
      method: API_METHODS.Options,
      headers: {
        origin: allowedOrigins[0],
        "access-control-request-method": API_METHODS.Put,
        "access-control-request-headers": "authorization, content-type, x-afterimage-organization",
      },
    });

    const response = applyApiCors(request, new Response(null), "request-05", allowedOrigins);

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-methods")).toContain(API_METHODS.Put);
  });

  it("rejects a preflight requesting an unapproved header", async () => {
    const request = new Request("http://127.0.0.1:4000/api/v1/projects", {
      method: API_METHODS.Options,
      headers: {
        origin: allowedOrigins[0],
        "access-control-request-method": API_METHODS.Post,
        "access-control-request-headers": "authorization, x-untrusted-header",
      },
    });
    const response = applyApiCors(request, new Response(null), "request-04", allowedOrigins);
    expect(response.status).toBe(403);
    expect(response.headers.has("access-control-allow-origin")).toBe(false);
  });
});
