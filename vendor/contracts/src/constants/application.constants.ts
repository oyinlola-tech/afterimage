import { DeletionAttemptResult, ServiceStatus } from "../enums";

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
  requestIdMaxLength: 128,
  deletionScopeKeyMaxLength: 64,
  connectorCapabilitiesMax: 8,
} as const;

export const RETRYABLE_DELETION_RESULTS = [
  DeletionAttemptResult.Retained,
  DeletionAttemptResult.Failed,
  DeletionAttemptResult.Unsupported,
  DeletionAttemptResult.SimulatedRetained,
] as const;

export const SIMULATED_CONNECTOR_ENDPOINTS = {
  Delete: "simulation://delete",
  Retain: "simulation://retain",
  RetainOnce: "simulation://retain-once",
} as const;
export const CONTROLLED_RETRIEVAL_ENDPOINT = "afterimage:controlled-retrieval";
export const CONTROLLED_VECTOR_LIMITS = { dimensions: 1536, records: 2000, results: 100 } as const;

export const RECEIPT_VERSION = "afterimage.receipt.v3";
export const RECEIPT_LIMITATIONS = {
  PhysicalErasureNotProven: "This receipt does not prove physical erasure.",
  UnregisteredSystemsOutOfScope: "Systems not registered in this project are outside the recorded coverage.",
  NoRetrievalChecksRecorded: "No retrieval verification checks are recorded in this receipt.",
  UnverifiedRetrievalChecks: "One or more configured retrieval checks remain unverified.",
  SimulationIsNotProviderEvidence: "Simulated deletion attempts are not evidence of provider operations.",
} as const;
export const DELETION_JOB_LIMITS = { maxClaims: 5, claimLeaseMilliseconds: 60_000 } as const;
export const API_VERSION = "v1";
export const API_HOST_FALLBACK = "api.afterimage.invalid";
export const API_V1_PREFIX = `/api/${API_VERSION}`;
export const API_INFO = {
  service: "afterimage-api",
  status: ServiceStatus.Available,
  version: API_VERSION,
} as const;
export const API_METHODS = { Get: "GET", Head: "HEAD", Post: "POST", Put: "PUT", Options: "OPTIONS" } as const;
export const HTTP_STATUS = {
  Ok: 200,
  Accepted: 202,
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
  identity: `${API_V1_PREFIX}/identity`,
  sources: `${API_V1_PREFIX}/sources`,
  sourceLegalHold: `${API_V1_PREFIX}/sources/legal-hold`,
  projects: `${API_V1_PREFIX}/projects`,
  connectors: `${API_V1_PREFIX}/connectors`,
  connectorHealth: `${API_V1_PREFIX}/connector-health`,
  artifacts: `${API_V1_PREFIX}/artifacts`,
  vectorSearch: `${API_V1_PREFIX}/vector-search`,
  lineage: `${API_V1_PREFIX}/lineage`,
  deletions: `${API_V1_PREFIX}/deletions`,
  deletionScope: `${API_V1_PREFIX}/deletion-scope`,
  deletionExecutions: `${API_V1_PREFIX}/deletion-executions`,
  verificationRuns: `${API_V1_PREFIX}/verification-runs`,
  resurrections: `${API_V1_PREFIX}/resurrections`,
  receipts: `${API_V1_PREFIX}/receipts`,
  organizations: `${API_V1_PREFIX}/organizations`,
  auditEvents: `${API_V1_PREFIX}/audit-events`,
  tombstones: `${API_V1_PREFIX}/tombstones`,
} as const;

export const HEADERS = {
  tenant: "x-afterimage-organization",
  idempotencyKey: "idempotency-key",
  requestId: "x-request-id",
  authorization: "authorization",
} as const;
export const API_CORS_METHODS = [API_METHODS.Get, API_METHODS.Post, API_METHODS.Put, API_METHODS.Options] as const;
export const API_CORS_HEADERS = [
  HEADERS.authorization,
  HEADERS.tenant,
  HEADERS.requestId,
  HEADERS.idempotencyKey,
  "content-type",
] as const;
export const API_CORS_MAX_AGE_SECONDS = 600;
export const API_CORS_PREFLIGHT_VARY = "Origin, Access-Control-Request-Method, Access-Control-Request-Headers";
