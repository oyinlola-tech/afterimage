import { buildReceiptPayload } from "../../../../packages/engine/src";
import { RECEIPT_VERSION, ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Clock, Hasher, IdGenerator, Signer, UnitOfWork } from "../../../interfaces";
import type { Receipt } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, issueReceiptSchema } from "../../../validators";

type Dependencies = { unitOfWork: UnitOfWork; ids: IdGenerator; clock: Clock; hasher: Hasher; signer: Signer };

export async function issueReceiptCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<Receipt> {
  const request = parseInput(issueReceiptSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ReceiptIssue)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const deletion = await repositories.deletions.findById(context.organizationId, request.deletionId);
    if (!deletion) throw notFound("Deletion request");
    const existing = (await repositories.receipts.findAll(context.organizationId, { deletionId: deletion.id }))[0];
    if (existing) return existing;

    const issuedAt = dependencies.clock.now().toISOString();
    const payload = buildReceiptPayload({
      version: RECEIPT_VERSION,
      organizationId: context.organizationId,
      deletionId: deletion.id,
      sourceId: deletion.sourceId,
      status: deletion.status,
      requestedAt: deletion.requestedAt,
      completedAt: deletion.completedAt,
      checks: deletion.checks,
    });
    const receipt: Receipt = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      deletionId: deletion.id,
      version: RECEIPT_VERSION,
      payload,
      digest: dependencies.hasher.digest(payload),
      signature: dependencies.signer.sign(payload),
      keyId: dependencies.signer.keyId,
      issuedAt,
    };
    await repositories.receipts.insert(receipt);
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.ReceiptIssued,
      actorId: context.actorId,
      subjectId: receipt.id,
      requestId: context.requestId,
      occurredAt: issuedAt,
    });
    return receipt;
  });
}
