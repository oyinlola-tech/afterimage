import { AfterimageClient } from "@afterimage/sdk";
import { loadConfig } from "../config/cli.config";
import { CLI_ERROR_MESSAGES } from "../constants";
import { CLI_ERROR_CODES, throwCliError } from "../errors";

export async function createAuthenticatedClient() {
  const config = await loadConfig();
  const organizationId = process.env.AFTERIMAGE_ORGANIZATION_ID ?? config.organizationId;
  const accessToken = process.env.AFTERIMAGE_TOKEN;
  if (!organizationId) throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.OrganizationRequired);
  if (!accessToken) throwCliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.AccessTokenRequired);
  return {
    config,
    client: new AfterimageClient({
      baseUrl: config.apiUrl,
      getAccessToken: async () => accessToken,
      getOrganizationId: async () => organizationId,
    }),
  };
}
