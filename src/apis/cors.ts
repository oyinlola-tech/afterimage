import {
  API_CORS_HEADERS,
  API_CORS_MAX_AGE_SECONDS,
  API_CORS_METHODS,
  API_CORS_PREFLIGHT_VARY,
  HEADERS,
  HTTP_STATUS,
} from "@afterimage/contracts";
import { forbidden } from "../errors";
import { writeErrorResponse } from "../controllers/http.controller";

export function applyApiCors(
  request: Request,
  response: Response,
  requestId: string,
  allowedOrigins: readonly string[],
): Response {
  const origin = request.headers.get("origin");
  if (!origin || !allowedOrigins.includes(origin)) {
    if (request.method === "OPTIONS") return writeErrorResponse(forbidden(), requestId);
    return response;
  }
  if (request.method === "OPTIONS") return createPreflightResponse(request, requestId, origin);

  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", origin);
  appendVary(headers, "Origin");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function createPreflightResponse(request: Request, requestId: string, origin: string): Response {
  const requestedMethod = request.headers.get("access-control-request-method") ?? "";
  const requestedHeaders = (request.headers.get("access-control-request-headers") ?? "")
    .split(",")
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);
  const allowedHeaders = API_CORS_HEADERS.map((header) => header.toLowerCase());
  if (
    !API_CORS_METHODS.some((method) => method === requestedMethod)
    || requestedHeaders.some((header) => !allowedHeaders.includes(header))
  ) {
    return writeErrorResponse(forbidden(), requestId);
  }
  return new Response(null, {
    status: HTTP_STATUS.NoContent,
    headers: {
      [HEADERS.requestId]: requestId,
      "access-control-allow-origin": origin,
      "access-control-allow-methods": API_CORS_METHODS.join(", "),
      "access-control-allow-headers": API_CORS_HEADERS.join(", "),
      "access-control-max-age": String(API_CORS_MAX_AGE_SECONDS),
      vary: API_CORS_PREFLIGHT_VARY,
    },
  });
}

function appendVary(headers: Headers, value: string): void {
  const existing = headers.get("vary");
  const values = new Set((existing ?? "").split(",").map((item) => item.trim()).filter(Boolean));
  values.add(value);
  headers.set("vary", [...values].join(", "));
}
