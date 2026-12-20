import { buildReceiptPayload } from "../../../../packages/engine/src";
import { RECEIPT_VERSION, ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { Clock, Hasher, IdGenerator, ReceiptUnitOfWork, Signer } from "../../../interfaces";
import type { Receipt } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, issueReceiptSchema } from "../../../validators";

type Dependencies = { unitOfWork: ReceiptUnitOfWork; ids: IdGenerator; clock: Clock; hasher: Hasher; signer: Signer };

export async function issueReceiptCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<{ receipt: Receipt; replayed: boolean }> {
  const request = parseInput(issueReceiptSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ReceiptIssue)) throw forbidden();

  return dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    await repositories.lockDeletion?.(context.organizationId, request.deletionId);
    const deletion = await repositories.deletions.findById(context.organizationId, request.deletionId);
    if (!deletion) throw notFound("Deletion request");
    const registeredSystems = await repositories.connectors.findAll(context.organizationId, {
      projectId: deletion.projectId,
    });
    const attempts = await repositories.deletionAttempts.findAll(context.organizationId, {
      deletionId: deletion.id,
    });
    const verificationRuns = await repositories.verificationRuns.findAll(context.organizationId, {
      deletionId: deletion.id,
    });

    const issuedAt = dependencies.clock.now().toISOString();
    const payload = buildReceiptPayload({
      version: RECEIPT_VERSION,
      organizationId: context.organizationId,
      deletionId: deletion.id,
      sourceId: deletion.sourceId,
      artifactIds: deletion.artifactIds,
      registeredSystems: registeredSystems.map(({ id, name, systemKind }) => ({
        id,
        name,
        kind: systemKind,
      })),
      status: deletion.status,
      requestedAt: deletion.requestedAt,
      completedAt: deletion.completedAt,
      checks: deletion.checks,
      attempts,
      verificationRuns: verificationRuns.map((run) => ({
        id: run.id,
        status: run.status,
        checks: run.checks,
        startedAt: run.startedAt,
        completedAt: run.completedAt,
      })),
    });
    const candidates = await repositories.receipts.findAll(context.organizationId, { deletionId: deletion.id });
    for (const existing of candidates) {
      if (existing.payload === payload && existing.keyId === dependencies.signer.keyId
        && await dependencies.signer.verify(payload, existing.signature)) {
        return { receipt: existing, replayed: true };
      }
    }
    const receipt: Receipt = {
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      deletionId: deletion.id,
      version: RECEIPT_VERSION,
      payload,
      digest: dependencies.hasher.digest(payload),
      signature: await dependencies.signer.sign(payload),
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
    return { receipt, replayed: false };
  });
}
