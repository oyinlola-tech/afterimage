import { z } from "zod";
import { VerificationStatus } from "../enums";
import { artifactCheckSchema } from "./api.schemas";

const id = z.uuid();
export const verificationStatusSchema = z.enum(VerificationStatus);
export const runVerificationSchema = z.strictObject({ deletionId: id });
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
