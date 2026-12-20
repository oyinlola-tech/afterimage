import { createHash } from "node:crypto";
import { KMSClient, KMSInvalidSignatureException, SignCommand, VerifyCommand } from "@aws-sdk/client-kms";
import type { Signer } from "../interfaces";
import { invalidSigningKey } from "../errors";

export function createKmsReceiptSigner(keyId: string, client: KMSClient): Signer {
  if (!/^arn:[a-z-]+:kms:[a-z0-9-]+:\d{12}:key\/[a-zA-Z0-9-]+$/.test(keyId)) throw invalidSigningKey();
  const digest = (payload: string) => createHash("sha256").update(payload, "utf8").digest();
  const algorithm = "RSASSA_PSS_SHA_256";
  return {
    keyId,
    async sign(payload) {
      const response = await client.send(new SignCommand({
        KeyId: keyId, Message: digest(payload), MessageType: "DIGEST", SigningAlgorithm: algorithm,
      }));
      if (!response.Signature) throw invalidSigningKey();
      return Buffer.from(response.Signature).toString("base64url");
    },
    async verify(payload, signature) {
      if (!/^[A-Za-z0-9_-]+$/.test(signature)) return false;
      try {
        const response = await client.send(new VerifyCommand({
          KeyId: keyId, Message: digest(payload), MessageType: "DIGEST",
          SigningAlgorithm: algorithm, Signature: Buffer.from(signature, "base64url"),
        }));
        return response.SignatureValid === true;
      } catch (error) {
        if (error instanceof KMSInvalidSignatureException) return false;
        throw error;
      }
    },
  };
}
