import { z } from "../../packages/contracts/src";
import { invalidAuthConfiguration } from "../errors";

const authEnvironmentSchema = z.object({
  COGNITO_USER_POOL_ID: z.string().regex(/^[\w-]+_[A-Za-z0-9]+$/),
  COGNITO_APP_CLIENT_ID: z.string().min(1),
});

export function loadAuthConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = authEnvironmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidAuthConfiguration();
  return {
    userPoolId: parsed.data.COGNITO_USER_POOL_ID,
    appClientId: parsed.data.COGNITO_APP_CLIENT_ID,
  };
}
