import { DeletionAttemptResult, DeletionStatus, LIMITS } from "@afterimage/contracts";

export const DASHBOARD_PAGE_SIZE = LIMITS.pageSizeDefault;
export const DASHBOARD_ACTIVITY_PAGE_SIZE = 8;

export const DASHBOARD_LIFECYCLE_LABELS = {
  [DeletionStatus.Requested]: "Requested",
  [DeletionStatus.Verifying]: "Verifying",
  [DeletionStatus.Verified]: "Verified",
  [DeletionStatus.PartiallyVerified]: "Partially verified",
  [DeletionStatus.Failed]: "Failed",
  [DeletionStatus.Held]: "On hold",
} as const;

export const DASHBOARD_ATTEMPT_RESULT_LABELS = {
  [DeletionAttemptResult.Pending]: "Pending",
  [DeletionAttemptResult.Deleted]: "Connector reported deleted",
  [DeletionAttemptResult.Retained]: "Retained",
  [DeletionAttemptResult.Unsupported]: "Unsupported",
  [DeletionAttemptResult.Failed]: "Failed",
  [DeletionAttemptResult.SimulatedDeleted]: "Simulated removal · no provider call",
  [DeletionAttemptResult.SimulatedRetained]: "Simulated retention · no provider call",
} as const;

export const DASHBOARD_SCOPE_BLOCK_LABELS = {
  legal_hold: "A legal hold blocks this deletion request.",
  already_deleted: "This source is already marked deleted.",
  tombstone_exists: "A deletion tombstone already exists for this source.",
} as const;

export const DASHBOARD_AUTH_COPY = {
  verificationCodeLabel: "Enter the verification code",
  newPasswordLabel: "Choose a new password",
  nextStepLabel: "Enter the next verification step",
} as const;
