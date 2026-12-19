import { z } from "zod";
import { fingerprintDigestSchema } from "./api.schemas";

const id = z.uuid();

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
