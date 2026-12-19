import { AfterimageApiError } from "@afterimage/sdk";

export const DASHBOARD_ERROR_MESSAGES = {
  Configuration: "Dashboard sign-in or API settings are missing. Check the web environment configuration.",
  SignIn: "We could not sign you in. Check your details and try again.",
  SignUp: "We could not create your account. Check your details and try again.",
  Confirmation: "That verification code could not be accepted. Check it and try again.",
  OrganizationLoad: "Organizations could not be loaded. Try again in a moment.",
  WorkspaceLoad: "Workspace data could not be loaded. Your access may be limited.",
  RequestFailed: "The request could not be completed. Try again.",
  SignOut: "The session could not be cleared. Try again.",
  SessionExpired: "Your session expired. Sign in again to continue.",
  PermissionDenied: "Your account does not have permission to view this workspace data.",
  ServiceUnavailable: "Afterimage could not reach its data services. Try again later.",
} as const;

export const DASHBOARD_AUTH_ERROR_MESSAGES: Record<string, string> = {
  CodeMismatchException: "That verification code is incorrect or expired.",
  ExpiredCodeException: "That verification code has expired. Request a new code.",
  LimitExceededException: "Too many attempts. Wait before trying again.",
  NotAuthorizedException: "The email or password is incorrect.",
  UserNotConfirmedException: "Verify your email before signing in.",
  UsernameExistsException: "An account with this email already exists.",
};

export function dashboardAuthError(error: unknown, fallback: string): string {
  if (typeof error !== "object" || error === null || !("name" in error)) return fallback;
  const name = String(error.name);
  return DASHBOARD_AUTH_ERROR_MESSAGES[name] ?? fallback;
}

export function dashboardRequestError(error: unknown, fallback: string): string {
  if (!(error instanceof AfterimageApiError)) return fallback;
  if (error.status === 401) return DASHBOARD_ERROR_MESSAGES.SessionExpired;
  if (error.status === 403) return DASHBOARD_ERROR_MESSAGES.PermissionDenied;
  if (error.status >= 500) return DASHBOARD_ERROR_MESSAGES.ServiceUnavailable;
  return error.message;
}
