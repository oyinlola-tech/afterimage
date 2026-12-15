import { API_INFO, HEADERS } from "../../packages/contracts/src/constants";

export function getApiStatus(requestId: string): Response {
  return Response.json({
    data: { service: API_INFO.service, status: API_INFO.status, apiVersion: API_INFO.version },
    requestId,
  }, { headers: { [HEADERS.requestId]: requestId } });
}
