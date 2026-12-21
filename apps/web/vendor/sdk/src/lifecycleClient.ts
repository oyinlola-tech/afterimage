import {
  API_METHODS,
  API_PATHS,
  API_V1_PREFIX,
  checkResurrectionSchema,
  deletionExecutionResponseSchema,
  deletionExecutionStatusResponseSchema,
  deletionListResponseSchema,
  deletionScopePreviewResponseSchema,
  deletionResponseSchema,
  executeDeletionSchema,
  getDeletionSchema,
  getDeletionExecutionSchema,
  getReceiptSchema,
  idParamSchema,
  issueReceiptSchema,
  listDeletionsSchema,
  listResurrectionEventsSchema,
  listVerificationRunsSchema,
  receiptIntegrityResponseSchema,
  requestDeletionSchema,
  resolveResurrectionSchema,
  previewDeletionScopeSchema,
  resurrectionCheckResponseSchema,
  resurrectionListResponseSchema,
  verificationRunListResponseSchema,
  runVerificationSchema,
  verificationRunResponseSchema,
  type CheckResurrectionInput,
  type CheckResurrectionResponse,
  type DeletionExecutionResponse,
  type DeletionExecutionStatusResponse,
  type DeletionListResponse,
  type DeletionScopePreviewResponse,
  type DeletionResponse,
  type ExecuteDeletionInput,
  type GetDeletionInput,
  type GetDeletionExecutionInput,
  type GetReceiptInput,
  type IdParamInput,
  type IssueReceiptInput,
  type ListResurrectionEventsInput,
  type ListVerificationRunsInput,
  type ListDeletionsInput,
  type ReceiptIntegrityResponse,
  type RequestDeletionInput,
  type ResolveResurrectionInput,
  type PreviewDeletionScopeInput,
  type ResurrectionListResponse,
  type VerificationRunListResponse,
  type RunVerificationInput,
  type VerificationRunResponse,
} from "@afterimage/contracts";
import type { ApiTransport } from "./clientTransport";

export async function requestDeletion(client: ApiTransport, input: RequestDeletionInput): Promise<DeletionResponse> {
  const request = requestDeletionSchema.parse(input);
  const path = API_PATHS.deletions.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return deletionResponseSchema.parse(response);
}

export async function previewDeletionScope(
  client: ApiTransport,
  input: PreviewDeletionScopeInput,
): Promise<DeletionScopePreviewResponse> {
  const parsed = previewDeletionScopeSchema.parse(input);
  const query = new URLSearchParams({ sourceId: parsed.sourceId });
  const path = `${API_PATHS.deletionScope.slice(API_V1_PREFIX.length)}?${query}`;
  return deletionScopePreviewResponseSchema.parse(await client.request<unknown>(path));
}

export async function getDeletion(client: ApiTransport, input: GetDeletionInput): Promise<DeletionResponse> {
  const parsed = getDeletionSchema.parse(input);
  const query = new URLSearchParams({ deletionId: parsed.deletionId });
  const path = `${API_PATHS.deletions.slice(API_V1_PREFIX.length)}?${query}`;
  return deletionResponseSchema.parse(await client.request<unknown>(path));
}

export async function listDeletions(
  client: ApiTransport,
  input: ListDeletionsInput,
): Promise<DeletionListResponse> {
  const parsed = listDeletionsSchema.parse(input);
  const query = new URLSearchParams({
    projectId: parsed.projectId,
    limit: String(parsed.limit),
    offset: String(parsed.offset),
  });
  const path = `${API_PATHS.deletions.slice(API_V1_PREFIX.length)}?${query}`;
  return deletionListResponseSchema.parse(await client.request<unknown>(path));
}

export async function executeDeletion(client: ApiTransport, input: ExecuteDeletionInput): Promise<DeletionExecutionResponse> {
  const request = executeDeletionSchema.parse(input);
  const path = API_PATHS.deletionExecutions.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return deletionExecutionResponseSchema.parse(response);
}

export async function getDeletionExecution(
  client: ApiTransport,
  input: GetDeletionExecutionInput,
): Promise<DeletionExecutionStatusResponse> {
  const parsed = getDeletionExecutionSchema.parse(input);
  const query = new URLSearchParams({ deletionId: parsed.deletionId });
  const path = `${API_PATHS.deletionExecutions.slice(API_V1_PREFIX.length)}?${query}`;
  return deletionExecutionStatusResponseSchema.parse(await client.request<unknown>(path));
}

export async function runVerification(client: ApiTransport, input: RunVerificationInput): Promise<VerificationRunResponse> {
  const request = runVerificationSchema.parse(input);
  const path = API_PATHS.verificationRuns.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return verificationRunResponseSchema.parse(response);
}

export async function getVerificationRun(client: ApiTransport, input: IdParamInput): Promise<VerificationRunResponse> {
  const parsed = idParamSchema.parse(input);
  const query = new URLSearchParams({ id: parsed.id });
  const path = `${API_PATHS.verificationRuns.slice(API_V1_PREFIX.length)}?${query}`;
  return verificationRunResponseSchema.parse(await client.request<unknown>(path));
}

export async function listVerificationRuns(
  client: ApiTransport,
  input: ListVerificationRunsInput,
): Promise<VerificationRunListResponse> {
  const parsed = listVerificationRunsSchema.parse(input);
  const query = new URLSearchParams({
    projectId: parsed.projectId,
    limit: String(parsed.limit),
    offset: String(parsed.offset),
  });
  const path = `${API_PATHS.verificationRuns.slice(API_V1_PREFIX.length)}?${query}`;
  return verificationRunListResponseSchema.parse(await client.request<unknown>(path));
}

export async function issueReceipt(client: ApiTransport, input: IssueReceiptInput): Promise<ReceiptIntegrityResponse> {
  const request = issueReceiptSchema.parse(input);
  const path = API_PATHS.receipts.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return receiptIntegrityResponseSchema.parse(response);
}

export async function getReceipt(client: ApiTransport, input: GetReceiptInput): Promise<ReceiptIntegrityResponse> {
  const parsed = getReceiptSchema.parse(input);
  const query = new URLSearchParams({ receiptId: parsed.receiptId });
  const path = `${API_PATHS.receipts.slice(API_V1_PREFIX.length)}?${query}`;
  return receiptIntegrityResponseSchema.parse(await client.request<unknown>(path));
}

export async function checkResurrections(client: ApiTransport, input: CheckResurrectionInput): Promise<CheckResurrectionResponse> {
  const request = checkResurrectionSchema.parse(input);
  const path = API_PATHS.resurrections.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return resurrectionCheckResponseSchema.parse(response);
}

export async function listResurrections(client: ApiTransport, input: ListResurrectionEventsInput): Promise<ResurrectionListResponse> {
  const parsed = listResurrectionEventsSchema.parse(input);
  const query = new URLSearchParams({
    projectId: parsed.projectId,
    limit: String(parsed.limit),
    offset: String(parsed.offset),
  });
  const path = `${API_PATHS.resurrections.slice(API_V1_PREFIX.length)}?${query}`;
  return resurrectionListResponseSchema.parse(await client.request<unknown>(path));
}

export async function resolveResurrection(
  client: ApiTransport,
  input: ResolveResurrectionInput,
): Promise<CheckResurrectionResponse> {
  const request = resolveResurrectionSchema.parse(input);
  const path = API_PATHS.resurrections.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Put,
    body: JSON.stringify(request),
  });
  return resurrectionCheckResponseSchema.parse(response);
}
