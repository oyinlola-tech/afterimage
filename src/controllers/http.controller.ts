import { HEADERS, LIMITS } from "../../packages/contracts/src/constants";
import { isAppError } from "../../packages/contracts/src/errors";
import { invalidJson, payloadTooLarge, requestFailed } from "../errors";

export async function readJsonBody(request: Request): Promise<unknown> {
  const text = await request.text();
  if (new TextEncoder().encode(text).byteLength > LIMITS.apiRequestBytesMax) {
    throw payloadTooLarge();
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw invalidJson();
  }
}

export function writeErrorResponse(error: unknown, requestId: string): Response {
  const appError = isAppError(error)
    ? error
    : requestFailed();
  return Response.json({
    error: { code: appError.code, message: appError.message, details: appError.details },
    requestId,
  }, { status: appError.status, headers: { [HEADERS.requestId]: requestId } });
}
