import { loadCognitoOAuthConfiguration } from "../config";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";
import { clearTokens, signInWithCognito, saveTokens } from "../auth";

export async function login(): Promise<void> {
  const configuration = loadCognitoOAuthConfiguration();
  const tokens = await signInWithCognito(configuration);
  await saveTokens(tokens);
  console.log(`Signed in. Access token expires at ${new Date(tokens.expiresAt).toISOString()}.`);
}

export async function logout(): Promise<void> {
  const removed = await clearTokens();
  if (!removed) throwCliError(CLI_ERROR_CODES.Authentication, CLI_ERROR_MESSAGES.NotSignedIn);
  console.log(CLI_ERROR_MESSAGES.LocalSignOut);
}
