import { AfterimageClient } from "@afterimage/sdk";
import type { DashboardConfiguration } from "../config";
import { getDashboardAccessToken } from "./cognitoAuth";

export function createDashboardClient(
  configuration: DashboardConfiguration,
  organizationId: string | null = null,
): AfterimageClient {
  return new AfterimageClient({
    baseUrl: configuration.apiUrl,
    getAccessToken: getDashboardAccessToken,
    getOrganizationId: async () => organizationId,
  });
}
