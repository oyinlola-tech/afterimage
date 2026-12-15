import { AppError, ErrorCode } from "../../packages/contracts/src/errors";

export { AppError, ErrorCode, ERROR_STATUS, isAppError } from "../../packages/contracts/src/errors";
export type { ErrorBody, ErrorDetail } from "../../packages/contracts/src/errors";

export const notFound = (entity: string) => new AppError(ErrorCode.NotFound, `${entity} not found`);
export const forbidden = () => new AppError(ErrorCode.Forbidden, "Permission denied");
export const unauthenticated = () =>
  new AppError(ErrorCode.Unauthenticated, "Authentication required");
export const conflict = (message: string) => new AppError(ErrorCode.Conflict, message);
export const legalHold = () => new AppError(ErrorCode.LegalHold, "Source is under legal hold");
export const invalid = (message: string, path = "") =>
  new AppError(ErrorCode.Validation, message, [{ path, message }]);
