import { z } from "../../packages/contracts/src";
import { invalidDatabaseConfiguration } from "../errors";

const environmentSchema = z.object({
  DATABASE_URL: z.url(),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export function loadDatabaseConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = environmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidDatabaseConfiguration();
  return {
    url: parsed.data.DATABASE_URL,
    poolMax: parsed.data.DATABASE_POOL_MAX,
    ssl: parsed.data.NODE_ENV === "production" ? { rejectUnauthorized: true } : undefined,
  };
}
