import { z } from "@afterimage/contracts";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

const cognitoConfigSchema = z.object({
  AFTERIMAGE_COGNITO_DOMAIN: z.url().refine((value) => {
    const url = new URL(value);
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && url.pathname === "/"
      && !url.search
      && !url.hash;
  }),
  AFTERIMAGE_COGNITO_CLIENT_ID: z.string().trim().min(1),
});

export type CognitoOAuthConfiguration = {
  domain: string;
  clientId: string;
};

export function loadCognitoOAuthConfiguration(
  environment: NodeJS.ProcessEnv = process.env,
): CognitoOAuthConfiguration {
  const parsed = cognitoConfigSchema.safeParse({
    ...environment,
    AFTERIMAGE_COGNITO_CLIENT_ID: environment.AFTERIMAGE_COGNITO_CLIENT_ID
      ?? environment.COGNITO_APP_CLIENT_ID,
  });
  if (!parsed.success) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.CognitoOAuthConfiguration);
  }
  return {
    domain: parsed.data.AFTERIMAGE_COGNITO_DOMAIN.replace(/\/$/, ""),
    clientId: parsed.data.AFTERIMAGE_COGNITO_CLIENT_ID,
  };
}
