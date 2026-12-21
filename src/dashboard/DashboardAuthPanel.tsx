"use client";

import { useState, type FormEvent } from "react";
import {
  CognitoSignInStep,
  CognitoSignUpStep,
  DashboardAuthMode,
  DashboardSignInChallenge,
} from "../enums";
import { DASHBOARD_AUTH_COPY } from "../constants";
import { dashboardAuthError, DASHBOARD_ERROR_MESSAGES } from "../errors";
import type { DashboardIdentity } from "../types";
import {
  confirmDashboardSignIn,
  confirmDashboardSignUp,
  getDashboardIdentity,
  resendDashboardSignUpCode,
  signInDashboardUser,
  signUpDashboardUser,
} from "../auth";

export function DashboardAuthPanel({
  onAuthenticated,
}: {
  onAuthenticated: (identity: DashboardIdentity) => void;
}) {
  const [mode, setMode] = useState<DashboardAuthMode>(DashboardAuthMode.SignIn);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [challenge, setChallenge] = useState<DashboardSignInChallenge>(DashboardSignInChallenge.VerificationCode);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === DashboardAuthMode.SignIn) await submitSignIn();
      if (mode === DashboardAuthMode.SignUp) await submitSignUp();
      if (mode === DashboardAuthMode.ConfirmSignUp) await confirmSignUp();
      if (mode === DashboardAuthMode.ConfirmSignIn) await confirmSignIn();
    } catch (cause) {
      const fallback = mode === DashboardAuthMode.SignUp
        ? DASHBOARD_ERROR_MESSAGES.SignUp
        : mode === DashboardAuthMode.ConfirmSignUp
          ? DASHBOARD_ERROR_MESSAGES.Confirmation
          : DASHBOARD_ERROR_MESSAGES.SignIn;
      setError(dashboardAuthError(cause, fallback));
    } finally {
      setBusy(false);
    }
  }

  async function submitSignIn() {
    const result = await signInDashboardUser(email, password);
    if (result.isSignedIn) return finishSignIn();
    const step = result.nextStep.signInStep;
    if (step === CognitoSignInStep.ConfirmWithNewPassword) {
      setChallenge(DashboardSignInChallenge.NewPassword);
    } else {
      setChallenge(DashboardSignInChallenge.VerificationCode);
    }
    setMode(DashboardAuthMode.ConfirmSignIn);
  }

  async function submitSignUp() {
    const result = await signUpDashboardUser(email, password);
    if (result.nextStep.signUpStep === CognitoSignUpStep.ConfirmSignUp) {
      setMode(DashboardAuthMode.ConfirmSignUp);
      setNotice("Check your email for a verification code.");
      return;
    }
    setMode(DashboardAuthMode.SignIn);
    setNotice("Your account is ready. Sign in to continue.");
  }

  async function confirmSignUp() {
    await confirmDashboardSignUp(email, verificationCode);
    setMode(DashboardAuthMode.SignIn);
    setPassword("");
    setVerificationCode("");
    setNotice("Email verified. Sign in to continue.");
  }

  async function confirmSignIn() {
    const challengeResponse = challenge === DashboardSignInChallenge.NewPassword ? password : verificationCode;
    const result = await confirmDashboardSignIn(challengeResponse);
    if (result.isSignedIn) return finishSignIn();
    setChallenge(DashboardSignInChallenge.NextStep);
    setVerificationCode("");
  }

  async function finishSignIn() {
    onAuthenticated(await getDashboardIdentity());
  }

  async function resendCode() {
    setResending(true);
    setError("");
    try {
      await resendDashboardSignUpCode(email);
      setNotice("A new verification code has been sent.");
    } catch (cause) {
      setError(dashboardAuthError(cause, DASHBOARD_ERROR_MESSAGES.Confirmation));
    } finally {
      setResending(false);
    }
  }

  const isConfirmation = mode === DashboardAuthMode.ConfirmSignUp
    || mode === DashboardAuthMode.ConfirmSignIn;
  const isSignUp = mode === DashboardAuthMode.SignUp;
  const isNewPassword = mode === DashboardAuthMode.ConfirmSignIn
    && challenge === DashboardSignInChallenge.NewPassword;
  const challengeLabel = challenge === DashboardSignInChallenge.NewPassword
    ? DASHBOARD_AUTH_COPY.newPasswordLabel
    : challenge === DashboardSignInChallenge.NextStep
      ? DASHBOARD_AUTH_COPY.nextStepLabel
      : DASHBOARD_AUTH_COPY.verificationCodeLabel;

  return (
    <main className="console-auth">
      <div className="console-auth-card">
        <p className="console-kicker">AFTERIMAGE WORKSPACE</p>
        <h1>{isConfirmation ? "Verify your sign-in" : isSignUp ? "Create an account" : "Welcome back"}</h1>
        <p className="console-muted">
          Sign in to inspect your organization’s registered sources, projects and audit activity.
        </p>
        <form className="console-form" onSubmit={submit}>
          <label>
            Email
            <input
              autoComplete="email"
              disabled={mode === DashboardAuthMode.ConfirmSignIn || mode === DashboardAuthMode.ConfirmSignUp}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          {!isConfirmation || isNewPassword ? (
            <label>
              {isNewPassword ? "New password" : "Password"}
              <input
                autoComplete={isNewPassword ? "new-password" : isSignUp ? "new-password" : "current-password"}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
          ) : (
            <label>
              {mode === DashboardAuthMode.ConfirmSignUp ? "Email verification code" : challengeLabel}
              <input
                autoComplete="one-time-code"
                inputMode="numeric"
                onChange={(event) => setVerificationCode(event.target.value)}
                required
                value={verificationCode}
              />
            </label>
          )}
          {error && <p className="console-message is-error" role="alert">{error}</p>}
          {notice && <p className="console-message" role="status">{notice}</p>}
          <button className="console-button is-primary" disabled={busy} type="submit">
            {busy ? "Working…" : isConfirmation ? "Continue" : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>
        {mode === DashboardAuthMode.ConfirmSignUp && (
          <button className="console-text-button" disabled={resending} onClick={() => void resendCode()} type="button">
            {resending ? "Sending…" : "Send a new verification code"}
          </button>
        )}
        {!isConfirmation && (
          <button
            className="console-text-button"
            onClick={() => {
              setMode(isSignUp ? DashboardAuthMode.SignIn : DashboardAuthMode.SignUp);
              setError("");
              setNotice("");
            }}
            type="button"
          >
            {isSignUp ? "Already have an account? Sign in" : "New to Afterimage? Create an account"}
          </button>
        )}
      </div>
    </main>
  );
}
