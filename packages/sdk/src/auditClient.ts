import {
  API_PATHS,
  API_V1_PREFIX,
  auditEventListResponseSchema,
  listAuditEventsSchema,
  type AuditEventListResponse,
  type ListAuditEventsInput,
} from "@afterimage/contracts";
import type { ApiTransport } from "./clientTransport";

export async function listAuditEvents(
  client: ApiTransport,
  input: ListAuditEventsInput = {},
): Promise<AuditEventListResponse> {
  const page = listAuditEventsSchema.parse(input);
  const query = new URLSearchParams({ limit: String(page.limit), offset: String(page.offset) });
  const path = `${API_PATHS.auditEvents.slice(API_V1_PREFIX.length)}?${query}`;
  return auditEventListResponseSchema.parse(await client.request<unknown>(path));
}
