export function getApiStatus(requestId: string): Response {
  return Response.json({
    data: { service: "afterimage-api", status: "available", apiVersion: "v1" },
    requestId,
  }, { headers: { "x-request-id": requestId } });
}
