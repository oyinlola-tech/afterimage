import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Hasher, Signer, TenantRepository } from "../../../interfaces";
import type { Receipt } from "../../../models";
import type { TenantContext } from "../../../types";

export type ReceiptIntegrity = { receipt: Receipt; digestValid: boolean; signatureValid: boolean };

export async function getReceiptQuery(
  context: TenantContext,
  receiptId: string,
  dependencies: {
    repositories: Pick<TenantRepository<Receipt>, "findById">;
    hasher: Hasher;
    signer: Signer;
  },
): Promise<ReceiptIntegrity> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ReceiptRead)) throw forbidden();
  const receipt = await dependencies.repositories.findById(context.organizationId, receiptId);
  if (!receipt) throw notFound("Receipt");
  return {
    receipt,
    digestValid: dependencies.hasher.digest(receipt.payload) === receipt.digest,
    signatureValid: dependencies.signer.keyId === receipt.keyId && await dependencies.signer.verify(receipt.payload, receipt.signature),
  };
}
