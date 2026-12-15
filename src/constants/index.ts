export { HEADERS, LIMITS, RECEIPT_VERSION } from "../../packages/contracts/src/constants";
export { ROLE_PERMISSIONS } from "./permissions";
export { DomainEventName } from "./events";

export const FINAL_DELETION_STATUSES = ["verified", "partially_verified", "failed"] as const;
export const REDACTED = "[redacted]";
export const SENSITIVE_LOG_KEYS = [
  "authorization",
  "token",
  "secret",
  "password",
  "fingerprint",
  "locator",
];
