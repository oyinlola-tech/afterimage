import { Amplify } from "aws-amplify";
import { cognitoUserPoolsTokenProvider } from "aws-amplify/auth/cognito";
import { sessionStorage } from "aws-amplify/utils";
import {
  confirmSignIn,
  confirmSignUp,
  fetchAuthSession,
  fetchUserAttributes,
  getCurrentUser,
  resendSignUpCode,
  signIn,
  signOut,
  signUp,
} from "aws-amplify/auth";
import type { DashboardConfiguration } from "../config";
import type { DashboardIdentity } from "../types";

let configuredFor: string | null = null;

export function configureDashboardAuth(configuration: DashboardConfiguration): void {
  const signature = `${configuration.userPoolId}:${configuration.userPoolClientId}`;
  if (configuredFor === signature) return;
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: configuration.userPoolId,
        userPoolClientId: configuration.userPoolClientId,
        loginWith: { email: true },
        signUpVerificationMethod: "code",
        userAttributes: { email: { required: true } },
      },
    },
  });
  cognitoUserPoolsTokenProvider.setKeyValueStorage(sessionStorage);
  configuredFor = signature;
}

export async function getDashboardIdentity(): Promise<DashboardIdentity> {
  const user = await getCurrentUser();
  const attributes = await fetchUserAttributes();
  return { username: user.username, email: attributes.email ?? null };
}

export async function getDashboardAccessToken(): Promise<string | null> {
  const session = await fetchAuthSession();
  return session.tokens?.accessToken?.toString() ?? null;
}

export function signInDashboardUser(email: string, password: string) {
  return signIn({ username: email, password });
}

export function confirmDashboardSignIn(challengeResponse: string) {
  return confirmSignIn({ challengeResponse });
}

export function signUpDashboardUser(email: string, password: string) {
  return signUp({ username: email, password, options: { userAttributes: { email } } });
}

export function confirmDashboardSignUp(email: string, confirmationCode: string) {
  return confirmSignUp({ username: email, confirmationCode });
}

export function resendDashboardSignUpCode(email: string) {
  return resendSignUpCode({ username: email });
}

export function signOutDashboardUser() {
  return signOut();
}
