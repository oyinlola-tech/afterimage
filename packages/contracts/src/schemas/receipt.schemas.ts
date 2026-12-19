import { z } from "zod";
import {
  artifactCheckSchema,
  deletionAttemptErrorClassSchema,
  deletionAttemptResultSchema,
  deletionOperationSchema,
  deletionStatusSchema,
  fingerprintDigestSchema,
  retryStateSchema,
  systemKindSchema,
} from "./api.schemas";
import { verificationStatusSchema } from "./verification.schemas";

const id = z.uuid();

const receiptAttemptSchema = z.strictObject({
  scopeKey: z.string().min(1),
  connectorId: id,
  artifactId: id.nullable(),
  attemptNumber: z.number().int().positive(),
  operation: deletionOperationSchema,
  result: deletionAttemptResultSchema,
  errorClass: deletionAttemptErrorClassSchema.nullable(),
  retryState: retryStateSchema,
  startedAt: z.string().datetime().nullable(),
  completedAt: z.string().datetime().nullable(),
});

const receiptVerificationRunSchema = z.strictObject({
  id,
  status: verificationStatusSchema,
  checks: z.array(artifactCheckSchema),
  startedAt: z.string().datetime(),
  completedAt: z.string().datetime(),
});

export const receiptPayloadSchema = z.strictObject({
  version: z.string().min(1),
  organizationId: id,
  deletionId: id,
  sourceId: id,
  artifactIds: z.array(id),
  status: deletionStatusSchema,
  requestedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
  checks: z.array(artifactCheckSchema),
  attempts: z.array(receiptAttemptSchema),
  verificationRuns: z.array(receiptVerificationRunSchema),
  registeredSystems: z.array(z.strictObject({ id, name: z.string(), kind: systemKindSchema })),
  checkedSystems: z.array(id),
  attemptedSystems: z.array(id),
  unverifiedSystems: z.array(id),
  systemsNotChecked: z.array(z.strictObject({ id, name: z.string(), kind: systemKindSchema })),
  limitations: z.array(z.string()),
});

export const receiptViewSchema = z.strictObject({
  id,
  deletionId: id,
  version: z.string().min(1),
  payload: z.string(),
  digest: fingerprintDigestSchema,
  signature: z.string().min(1),
  keyId: z.string().min(1),
  issuedAt: z.string().datetime(),
});

export const receiptIntegrityResponseSchema = z.strictObject({
  data: z.strictObject({
    receipt: receiptViewSchema,
    digestValid: z.boolean(),
    signatureValid: z.boolean(),
  }),
  requestId: z.string().min(1),
});
