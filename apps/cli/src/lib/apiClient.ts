import { AfterimageClient } from "@afterimage/sdk";
import { loadConfig } from "../config/cli.config";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";
import { loadTokens } from "../auth/tokenStore";

export async function createAuthenticatedClient(
  requireOrganization = true,
  selectedOrganizationId?: string,
) {
  const config = await loadConfig();
  const organizationId = selectedOrganizationId ?? process.env.AFTERIMAGE_ORGANIZATION_ID ?? config.organizationId;
  const accessToken = process.env.AFTERIMAGE_TOKEN ?? (await loadTokens())?.accessToken;
  if (requireOrganization && !organizationId) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.OrganizationRequired);
  }
  if (!accessToken) throwCliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.AccessTokenRequired);
  return {
    config,
    client: new AfterimageClient({
      baseUrl: config.apiUrl,
      getAccessToken: async () => accessToken,
      getOrganizationId: async () => requireOrganization ? organizationId : null,
    }),
  };
}
