import { z } from "@afterimage/contracts";
import { invalidDatabaseConfiguration } from "../errors";
import { RuntimeEnvironment } from "../enums";

const environmentSchema = z.object({
  DATABASE_URL: z.url(),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
  NODE_ENV: z.enum(RuntimeEnvironment).default(RuntimeEnvironment.Development),
});

export function loadDatabaseConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = environmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidDatabaseConfiguration();
  return {
    url: parsed.data.DATABASE_URL,
    poolMax: parsed.data.DATABASE_POOL_MAX,
    environment: parsed.data.NODE_ENV,
    ssl: parsed.data.NODE_ENV === RuntimeEnvironment.Production ? { rejectUnauthorized: true } : undefined,
  };
}
