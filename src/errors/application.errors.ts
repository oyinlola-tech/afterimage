import { AppError, CONFIGURATION_ERROR_MESSAGES, ERROR_MESSAGES, ErrorCode, type ErrorDetail } from "@afterimage/contracts";

export {
  AppError,
  CONFIGURATION_ERROR_MESSAGES,
  ERROR_MESSAGES,
  ErrorCode,
  ERROR_STATUS,
  isAppError,
} from "@afterimage/contracts";
export type { ErrorBody, ErrorDetail } from "@afterimage/contracts";

export const notFound = (entity: string) => new AppError(ErrorCode.NotFound, `${entity} not found`);
export const forbidden = () => new AppError(ErrorCode.Forbidden, ERROR_MESSAGES.PermissionDenied);
export const unauthenticated = () =>
  new AppError(ErrorCode.Unauthenticated, ERROR_MESSAGES.AuthenticationRequired);
export const conflict = (message: string) => new AppError(ErrorCode.Conflict, message);
export const legalHold = () => new AppError(ErrorCode.LegalHold, ERROR_MESSAGES.SourceLegalHold);
export const lineageDepthExceeded = () => validationError(ERROR_MESSAGES.LineageDepthExceeded);
export const invalid = (message: string, path = "") =>
  validationError(message, [{ path, message }]);
export const validationError = (message: string, details: readonly ErrorDetail[] = []) =>
  new AppError(ErrorCode.Validation, message, details);
export const invalidJson = () => validationError(ERROR_MESSAGES.InvalidJson);
export const payloadTooLarge = () => new AppError(ErrorCode.PayloadTooLarge, ERROR_MESSAGES.PayloadTooLarge);
export const requestFailed = () => new AppError(ErrorCode.Internal, ERROR_MESSAGES.RequestFailed);
export const featureApiUnavailable = () =>
  new AppError(ErrorCode.ServiceUnavailable, ERROR_MESSAGES.FeatureApiUnavailable);
export const deletionQueueUnavailable = () =>
  new AppError(ErrorCode.ServiceUnavailable, ERROR_MESSAGES.DeletionQueueUnavailable);

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

export const invalidApiConfiguration = () => new ConfigurationError(CONFIGURATION_ERROR_MESSAGES.Api);
export const invalidAuthConfiguration = () =>
  new ConfigurationError(CONFIGURATION_ERROR_MESSAGES.Authentication);
export const invalidDatabaseConfiguration = () =>
  new ConfigurationError(CONFIGURATION_ERROR_MESSAGES.Database);
export const invalidDeletionQueueConfiguration = () =>
  new ConfigurationError(CONFIGURATION_ERROR_MESSAGES.DeletionQueue);
export const invalidS3DeletionConfiguration = () =>
  new ConfigurationError(CONFIGURATION_ERROR_MESSAGES.S3Deletion);
export const invalidSigningKey = () => new ConfigurationError(CONFIGURATION_ERROR_MESSAGES.SigningKey);
