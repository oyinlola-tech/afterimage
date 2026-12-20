import { HEADERS, HTTP_STATUS } from "@afterimage/contracts";
import { getReceiptSchema, receiptIntegrityResponseSchema } from "@afterimage/contracts";
import { featureApiUnavailable } from "../errors";
import type { FeatureRouteDependencies } from "../interfaces";
import type { Receipt } from "../models";
import { resolveTenantContextMiddleware } from "../middlewares/resolveTenantContext.middleware";
import { getReceiptQuery, issueReceiptCommand } from "../services/receipts";
import { parseInput } from "../validators";
import { readJsonBody, writeErrorResponse } from "./http.controller";

export async function issueReceiptController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveTenantContextMiddleware(request.headers, {
      authenticator: dependencies.authenticator,
      memberships: dependencies.memberships,
      ids: { next: () => requestId },
    });
    const { receiptUnitOfWork, hasher, signer } = requireReceiptPorts(dependencies);
    const result = await issueReceiptCommand(context, await readJsonBody(request), {
      unitOfWork: receiptUnitOfWork,
      ids: dependencies.ids,
      clock: dependencies.clock,
      hasher,
      signer,
    });
    const response = receiptIntegrityResponseSchema.parse({
      data: {
        receipt: toReceiptView(result.receipt),
        digestValid: hasher.digest(result.receipt.payload) === result.receipt.digest,
        signatureValid: signer.keyId === result.receipt.keyId &&
          await signer.verify(result.receipt.payload, result.receipt.signature),
      },
      requestId,
    });
    return Response.json(response, {
      status: result.replayed ? HTTP_STATUS.Ok : HTTP_STATUS.Created,
      headers: { [HEADERS.requestId]: requestId },
    });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

export async function getReceiptController(
  request: Request,
  requestId: string,
  dependencies: FeatureRouteDependencies,
): Promise<Response> {
  try {
    const context = await resolveTenantContextMiddleware(request.headers, {
      authenticator: dependencies.authenticator,
      memberships: dependencies.memberships,
      ids: { next: () => requestId },
    });
    const { receiptUnitOfWork, hasher, signer } = requireReceiptPorts(dependencies);
    const { receiptId } = parseInput(getReceiptSchema, {
      receiptId: new URL(request.url).searchParams.get("receiptId"),
    });
    const integrity = await receiptUnitOfWork.transaction(context.organizationId, (repositories) =>
      getReceiptQuery(context, receiptId, { repositories: repositories.receipts, hasher, signer }));
    const response = receiptIntegrityResponseSchema.parse({
      data: { ...integrity, receipt: toReceiptView(integrity.receipt) },
      requestId,
    });
    return Response.json(response, { headers: { [HEADERS.requestId]: requestId } });
  } catch (error) {
    return writeErrorResponse(error, requestId);
  }
}

function toReceiptView(receipt: Receipt) {
  return {
    id: receipt.id,
    deletionId: receipt.deletionId,
    version: receipt.version,
    payload: receipt.payload,
    digest: receipt.digest,
    signature: receipt.signature,
    keyId: receipt.keyId,
    issuedAt: receipt.issuedAt,
  };
}

function requireReceiptPorts(dependencies: FeatureRouteDependencies) {
  if (!dependencies.receiptUnitOfWork || !dependencies.hasher || !dependencies.signer) {
    throw featureApiUnavailable();
  }
  return {
    receiptUnitOfWork: dependencies.receiptUnitOfWork,
    hasher: dependencies.hasher,
    signer: dependencies.signer,
  };
}
