import { z } from "zod";
import { VerificationStatus } from "../enums";
import { artifactCheckSchema, pageSchema } from "./api.schemas";

const id = z.uuid();
export const verificationStatusSchema = z.enum(VerificationStatus);
export const runVerificationSchema = z.strictObject({ deletionId: id });
export const listVerificationRunsSchema = pageSchema.extend({ projectId: id });
export const verificationRunViewSchema = z.strictObject({
  id,
  projectId: id,
  deletionId: id,
  status: verificationStatusSchema,
  checks: z.array(artifactCheckSchema),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime(),
});
export const verificationRunResponseSchema = z.strictObject({
  data: verificationRunViewSchema,
  requestId: z.string().min(1),
});
export const verificationRunListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(verificationRunViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});
