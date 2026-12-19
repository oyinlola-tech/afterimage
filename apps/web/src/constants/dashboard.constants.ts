import { DeletionStatus, LIMITS } from "@afterimage/contracts";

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

export const DASHBOARD_AUTH_COPY = {
  verificationCodeLabel: "Enter the verification code",
  newPasswordLabel: "Choose a new password",
  nextStepLabel: "Enter the next verification step",
} as const;
