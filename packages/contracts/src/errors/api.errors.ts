import { z } from "zod";
import { HTTP_STATUS } from "../constants";

export const ErrorCode = {
  Validation: "validation_error",
  Unauthenticated: "unauthenticated",
  Forbidden: "forbidden",
  NotFound: "not_found",
  Conflict: "conflict",
  LegalHold: "legal_hold",
  PayloadTooLarge: "payload_too_large",
  ServiceUnavailable: "service_unavailable",
  Internal: "internal_error",
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export const ERROR_STATUS: Record<ErrorCode, number> = {
  validation_error: HTTP_STATUS.BadRequest,
  unauthenticated: HTTP_STATUS.Unauthorized,
  forbidden: HTTP_STATUS.Forbidden,
  not_found: HTTP_STATUS.NotFound,
  conflict: HTTP_STATUS.Conflict,
  legal_hold: HTTP_STATUS.Locked,
  payload_too_large: HTTP_STATUS.PayloadTooLarge,
  service_unavailable: HTTP_STATUS.ServiceUnavailable,
  internal_error: HTTP_STATUS.InternalServerError,
};

export const ERROR_MESSAGES = {
  FeatureApiUnavailable: "Feature API is not configured",
  PayloadTooLarge: "Request body exceeds the configured limit",
  InvalidJson: "Request body must contain valid JSON",
  RequestFailed: "Request could not be completed",
  PermissionDenied: "Permission denied",
  AuthenticationRequired: "Authentication required",
  SourceLegalHold: "Source is under legal hold",
  SourceAlreadyDeleted: "Source is already marked deleted",
  SourceAlreadyRegistered: "Source reference is already registered by this connector",
  IdempotencyKeyReused: "Idempotency key was already used for a different request",
  TombstoneAlreadyExists: "A deletion tombstone already exists for this source",
  ResurrectionBlocked: "Source data matches a deletion tombstone; re-ingestion was blocked and recorded",
  DeletionExecutionNotAllowed: "A verified or legally held deletion cannot be executed",
  DeletionRetryScopeInvalid: "Retry scopes must belong to the deletion request",
  DeletionRetryNotAllowed: "Only the latest failed, retained, or unsupported scope attempt can be retried",
  DeletionQueueUnavailable: "Deletion work could not be dispatched; retry with the same idempotency key",
  ResurrectionAlreadyResolved: "Resurrection event has already been resolved",
  ControlledVectorBounds: "Controlled vector search exceeds supported bounds",
  ControlledVectorScope: "Controlled vector connector scope is invalid",
  ControlledVectorExists: "Controlled vector already exists",
  VerificationScopeMissingIdentity: "Verification scope must include the source identity",
  VerificationScopeTooLarge: "Verification scope exceeds the configured maximum",
  ArtifactProjectMismatch: "Source, connector, and project must share the same tenant and project",
  DuplicateParentArtifacts: "Parent artifacts must be unique",
  ParentArtifactSourceMismatch: "Parent artifact must belong to this source",
  ArtifactIdentifierAlreadyExists: "Artifact identifier already exists",
  LineageDepthExceeded: "Lineage exceeds the maximum supported depth",
} as const;

export const CONFIGURATION_ERROR_MESSAGES = {
  Api: "API environment configuration is invalid",
  Authentication: "Authentication environment configuration is invalid",
  Database: "Database environment configuration is invalid",
  DeletionQueue: "Deletion queue environment configuration is invalid",
  S3Deletion: "S3 deletion connector environment configuration is invalid",
  SigningKey: "Local receipt signing requires a 32-character key and is unavailable in production",
} as const;

export type ErrorDetail = { path: string; message: string };

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly details: readonly ErrorDetail[];

  constructor(code: ErrorCode, message: string, details: readonly ErrorDetail[] = []) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.details = details;
  }

  get status(): number {
    return ERROR_STATUS[this.code];
  }
}

export function isAppError(value: unknown): value is AppError {
  return value instanceof AppError;
}

export type ErrorBody = {
  error: { code: ErrorCode; message: string; details: ErrorDetail[] };
  requestId: string;
};

export const apiErrorSchema = z.strictObject({
  requestId: z.string().min(1),
  error: z.strictObject({
    code: z.enum(ErrorCode),
    message: z.string(),
    details: z.array(z.strictObject({ path: z.string(), message: z.string() })),
  }),
});

