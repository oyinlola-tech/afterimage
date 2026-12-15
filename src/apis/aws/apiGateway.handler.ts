import type { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";
import { API_METHODS, HEADERS } from "../../../packages/contracts/src/constants";
import { routeApiRequestWithRuntime } from "../apiRuntime";

export async function handler(event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> {
  const requestId = event.requestContext.requestId || crypto.randomUUID();
  const headers = new Headers();
  for (const [key, value] of Object.entries(event.headers)) {
    if (value !== undefined) headers.set(key, value);
  }
  headers.set(HEADERS.requestId, requestId);
  const body = event.body
    ? event.isBase64Encoded ? Buffer.from(event.body, "base64").toString("utf8") : event.body
    : undefined;
  const method = event.requestContext.http.method;
  const url = `https://${headers.get("host") ?? "api.afterimage.invalid"}${event.rawPath}`;
  const request = new Request(`${url}${event.rawQueryString ? `?${event.rawQueryString}` : ""}`, {
    method,
    headers,
    body: method === API_METHODS.Get || method === API_METHODS.Head ? undefined : body,
  });
  const response = await routeApiRequestWithRuntime(request, requestId);
  return {
    statusCode: response.status,
    headers: Object.fromEntries(response.headers.entries()),
    body: await response.text(),
    isBase64Encoded: false,
  };
}
