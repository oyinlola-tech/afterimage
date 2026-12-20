export {
  HEADERS,
  LIMITS,
  RECEIPT_LIMITATIONS,
  RECEIPT_VERSION,
  SIMULATED_CONNECTOR_ENDPOINTS,
} from "@afterimage/contracts";
export { ROLE_PERMISSIONS } from "./permissions";

import { DeletionStatus } from "@afterimage/contracts";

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
