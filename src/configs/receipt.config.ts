import { z } from "@afterimage/contracts";
import { RuntimeEnvironment } from "../enums";
import { invalidSigningKey } from "../errors";

const receiptSigningSchema = z.object({
  RECEIPT_KMS_KEY_ARN: z.string().trim().min(1).optional(),
  RECEIPT_KMS_VERIFY_KEY_ARNS: z.string().optional(),
  RECEIPT_SIGNING_KEY_ID: z.string().trim().min(1).optional(),
  RECEIPT_SIGNING_SECRET: z.string().optional(),
  NODE_ENV: z.enum(RuntimeEnvironment).default(RuntimeEnvironment.Development),
});

export function loadReceiptSigningConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = receiptSigningSchema.safeParse(environment);
  if (!parsed.success) throw invalidSigningKey();
  const { RECEIPT_KMS_KEY_ARN: kmsKeyArn, RECEIPT_KMS_VERIFY_KEY_ARNS: verifyKeys,
    RECEIPT_SIGNING_KEY_ID: keyId, RECEIPT_SIGNING_SECRET: secret, NODE_ENV } = parsed.data;
  if (kmsKeyArn) {
    if (keyId || secret) throw invalidSigningKey();
    return { kind: "kms" as const, keyId: kmsKeyArn, historicalKeys: verifyKeys?.split(",").map((key) => key.trim()).filter(Boolean) ?? [] };
  }
  if (verifyKeys) throw invalidSigningKey();
  if (!keyId && !secret) return null;
  if (!keyId || !secret || secret.length < 32 || NODE_ENV === RuntimeEnvironment.Production) {
    throw invalidSigningKey();
  }
  return { kind: "local" as const, keyId, secret };
}
