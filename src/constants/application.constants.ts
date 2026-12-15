export { HEADERS, LIMITS, RECEIPT_VERSION } from "../../packages/contracts/src/constants";
export { ROLE_PERMISSIONS } from "./permissions";

import { DeletionStatus } from "../../packages/contracts/src/enums";

export const FINAL_DELETION_STATUSES = [
  DeletionStatus.Verified,
  DeletionStatus.PartiallyVerified,
  DeletionStatus.Failed,
] as const;
export const REDACTED = "[redacted]";
export const SENSITIVE_LOG_KEYS = [
  "authorization",
  "token",
  "secret",
  "password",
  "fingerprint",
  "locator",
];
