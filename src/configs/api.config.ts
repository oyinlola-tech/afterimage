import { z } from "../../packages/contracts/src";
import { invalidApiConfiguration } from "../errors";

const apiEnvironmentSchema = z.object({
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
});

export function loadApiConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = apiEnvironmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidApiConfiguration();
  return { port: parsed.data.API_PORT };
}
