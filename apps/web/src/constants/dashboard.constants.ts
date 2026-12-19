import { LIMITS } from "@afterimage/contracts";

export const DASHBOARD_PAGE_SIZE = LIMITS.pageSizeDefault;
export const DASHBOARD_ACTIVITY_PAGE_SIZE = 8;

export const DASHBOARD_AUTH_COPY = {
  verificationCodeLabel: "Enter the verification code",
  newPasswordLabel: "Choose a new password",
  nextStepLabel: "Enter the next verification step",
} as const;
