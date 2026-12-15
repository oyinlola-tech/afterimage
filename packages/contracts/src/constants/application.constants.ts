export const LIMITS = {
  nameMaxLength: 120,
  descriptionMaxLength: 2000,
  externalRefMaxLength: 512,
  reasonMaxLength: 1000,
  pageSizeDefault: 50,
  pageSizeMax: 200,
  lineageDepthMax: 64,
  lineageParentsMax: 32,
  idempotencyKeyMaxLength: 128,
  verificationScopeMax: 200,
  apiRequestBytesMax: 1_048_576,
} as const;

export const RECEIPT_VERSION = "afterimage.receipt.v1";
export const API_VERSION = "v1";
export const API_V1_PREFIX = `/api/${API_VERSION}`;
export const API_INFO = {
  service: "afterimage-api",
  status: "available",
  version: API_VERSION,
} as const;
export const API_METHODS = { Get: "GET", Head: "HEAD", Post: "POST" } as const;
export const HTTP_STATUS = {
  Ok: 200,
  Created: 201,
  NoContent: 204,
  BadRequest: 400,
  Unauthorized: 401,
  Forbidden: 403,
  NotFound: 404,
  Conflict: 409,
  PayloadTooLarge: 413,
  Locked: 423,
  InternalServerError: 500,
  ServiceUnavailable: 503,
} as const;
export const API_PATHS = {
  status: `${API_V1_PREFIX}/status`,
  sources: `${API_V1_PREFIX}/sources`,
  projects: `${API_V1_PREFIX}/projects`,
  connectors: `${API_V1_PREFIX}/connectors`,
  artifacts: `${API_V1_PREFIX}/artifacts`,
  lineage: `${API_V1_PREFIX}/lineage`,
  deletions: `${API_V1_PREFIX}/deletions`,
} as const;

export const HEADERS = {
  tenant: "x-afterimage-organization",
  idempotencyKey: "idempotency-key",
  requestId: "x-request-id",
  authorization: "authorization",
} as const;
