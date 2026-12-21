import {
  API_PATHS,
  API_V1_PREFIX,
  listTombstonesSchema,
  tombstoneListResponseSchema,
  type ListTombstonesInput,
  type TombstoneListResponse,
} from "@afterimage/contracts";
import type { ApiTransport } from "./clientTransport";

export async function listTombstones(
  client: ApiTransport,
  input: ListTombstonesInput,
): Promise<TombstoneListResponse> {
  const page = listTombstonesSchema.parse(input);
  const query = new URLSearchParams({
    projectId: page.projectId,
    limit: String(page.limit),
    offset: String(page.offset),
  });
  const path = `${API_PATHS.tombstones.slice(API_V1_PREFIX.length)}?${query}`;
  return tombstoneListResponseSchema.parse(await client.request<unknown>(path));
}
