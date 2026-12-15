import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Signer } from "../../../interfaces";
import type { Receipt } from "../../../models";
import type { TenantContext } from "../../../types";

export type ReceiptIntegrity = { receipt: Receipt; digestValid: boolean; signatureValid: boolean };

export async function getReceiptQuery(
  context: TenantContext,
  receiptId: string,
  dependencies: { repositories: import("../../../interfaces").Repositories; hasher: import("../../../interfaces").Hasher; signer: Signer },
): Promise<ReceiptIntegrity> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ReceiptRead)) throw forbidden();
  const receipt = await dependencies.repositories.receipts.findById(context.organizationId, receiptId);
  if (!receipt) throw notFound("Receipt");
  return {
    receipt,
    digestValid: dependencies.hasher.digest(receipt.payload) === receipt.digest,
    signatureValid: dependencies.signer.keyId === receipt.keyId && dependencies.signer.verify(receipt.payload, receipt.signature),
  };
}
