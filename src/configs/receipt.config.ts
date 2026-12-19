import { z } from "@afterimage/contracts";
import { RuntimeEnvironment } from "../enums";
import { invalidSigningKey } from "../errors";

const receiptSigningSchema = z.object({
  RECEIPT_SIGNING_KEY_ID: z.string().trim().min(1).optional(),
  RECEIPT_SIGNING_SECRET: z.string().optional(),
  NODE_ENV: z.enum(RuntimeEnvironment).default(RuntimeEnvironment.Development),
});

export function loadReceiptSigningConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = receiptSigningSchema.safeParse(environment);
  if (!parsed.success) throw invalidSigningKey();
  const { RECEIPT_SIGNING_KEY_ID: keyId, RECEIPT_SIGNING_SECRET: secret, NODE_ENV } = parsed.data;
  if (!keyId && !secret) return null;
  if (!keyId || !secret || secret.length < 32 || NODE_ENV === RuntimeEnvironment.Production) {
    throw invalidSigningKey();
  }
  return { keyId, secret };
}
