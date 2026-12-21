import {
  API_METHODS,
  API_PATHS,
  API_V1_PREFIX,
  createOrganizationSchema,
  organizationListResponseSchema,
  organizationResponseSchema,
  type CreateOrganizationInput,
  type OrganizationListResponse,
  type OrganizationResponse,
} from "@afterimage/contracts";
import type { ApiTransport } from "./clientTransport";

export async function createOrganization(
  client: ApiTransport,
  input: CreateOrganizationInput,
): Promise<OrganizationResponse> {
  const request = createOrganizationSchema.parse(input);
  const path = API_PATHS.organizations.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return organizationResponseSchema.parse(response);
}

export async function listOrganizations(client: ApiTransport): Promise<OrganizationListResponse> {
  const path = API_PATHS.organizations.slice(API_V1_PREFIX.length);
  return organizationListResponseSchema.parse(await client.request<unknown>(path));
}
