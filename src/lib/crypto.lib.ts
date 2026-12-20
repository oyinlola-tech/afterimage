import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { Hasher, Signer } from "../interfaces";
import { invalidSigningKey } from "../errors";

export const sha256Hasher: Hasher = {
  digest(value) {
    return createHash("sha256").update(value, "utf8").digest("hex");
  },
};

export function createLocalHmacSigner(keyId: string, secret: string) {
  if (secret.length < 32) throw invalidSigningKey();
  const sign = (payload: string) => createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
  return {
    keyId,
    sign,
    verify(payload: string, signature: string, receiptKeyId = keyId) {
      if (receiptKeyId !== keyId) return false;
      const expected = Buffer.from(sign(payload));
      const actual = Buffer.from(signature);
      return expected.length === actual.length && timingSafeEqual(expected, actual);
    },
  } satisfies Signer;
}
