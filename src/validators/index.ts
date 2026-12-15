import type { z } from "../../packages/contracts/src";
import { AppError, ErrorCode } from "../errors";

export * from "../../packages/contracts/src/schemas";

export function parseInput<S extends z.ZodType>(schema: S, input: unknown): z.output<S> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const details = result.error.issues.map((issue) => ({
    path: issue.path.map(String).join("."),
    message: issue.message,
  }));
  throw new AppError(ErrorCode.Validation, "Invalid input", details);
}
