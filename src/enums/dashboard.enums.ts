export const DashboardAuthMode = {
  SignIn: "sign_in",
  SignUp: "sign_up",
  ConfirmSignUp: "confirm_sign_up",
  ConfirmSignIn: "confirm_sign_in",
} as const;
export type DashboardAuthMode = (typeof DashboardAuthMode)[keyof typeof DashboardAuthMode];

export const DashboardSignInChallenge = {
  VerificationCode: "verification_code",
  NewPassword: "new_password",
  NextStep: "next_step",
} as const;
export type DashboardSignInChallenge =
  (typeof DashboardSignInChallenge)[keyof typeof DashboardSignInChallenge];

export const CognitoSignInStep = {
  ConfirmWithNewPassword: "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED",
} as const;

export const CognitoSignUpStep = {
  ConfirmSignUp: "CONFIRM_SIGN_UP",
} as const;
