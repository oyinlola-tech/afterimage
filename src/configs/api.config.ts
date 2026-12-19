import { z } from "@afterimage/contracts";
import { invalidApiConfiguration } from "../errors";

const apiEnvironmentSchema = z.object({
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  API_ALLOWED_ORIGINS: z.string().default("http://localhost:3000,http://127.0.0.1:3000")
    .transform((value) => value.split(",").map((origin) => origin.trim()))
    .pipe(z.array(z.url().refine((value) => {
      const url = new URL(value);
      return url.origin === value
        && (url.protocol === "https:" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
    })).min(1)),
});

export function loadApiConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = apiEnvironmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidApiConfiguration();
  return { port: parsed.data.API_PORT, allowedOrigins: parsed.data.API_ALLOWED_ORIGINS };
}
