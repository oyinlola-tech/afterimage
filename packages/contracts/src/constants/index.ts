export const LIMITS = {
  nameMaxLength: 120,
  descriptionMaxLength: 2000,
  externalRefMaxLength: 512,
  reasonMaxLength: 1000,
  fingerprintMaxLength: 256,
  pageSizeDefault: 50,
  pageSizeMax: 200,
  lineageDepthMax: 64,
  idempotencyKeyMaxLength: 128,
  verificationScopeMax: 200,
} as const;

export const RECEIPT_VERSION = "afterimage.receipt.v1";

export const HEADERS = {
  tenant: "x-afterimage-organization",
  idempotencyKey: "idempotency-key",
  requestId: "x-request-id",
  authorization: "authorization",
} as const;
