import type { z } from "@afterimage/contracts";
import { validationError } from "../errors";

export * from "@afterimage/contracts";

export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({
    path: issue.path.map(String).join("."),
    message: issue.message,
  }));
  throw validationError("Invalid input", details);
}
