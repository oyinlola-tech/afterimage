export { HEADERS, LIMITS, RECEIPT_LIMITATIONS, RECEIPT_VERSION } from "@afterimage/contracts";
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
export const SIMULATED_CONNECTOR_ENDPOINTS = {
  Delete: "simulation://delete",
  Retain: "simulation://retain",
  RetainOnce: "simulation://retain-once",
} as const;
