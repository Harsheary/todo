import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCurrentUser,
  resendVerificationEmail,
  signInWithEmailPassword,
  signOut,
  signUpWithEmailPassword,
  verifyEmail,
} from "../services/authService";
import type { AuthMode, AuthStage, AuthUser } from "../types";

const isVerificationRequiredError = (message: string | undefined) =>
  typeof message === "string" &&
  /verification required|email verification/i.test(message);

export const useAuth = () => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("signIn");
  const [authStage, setAuthStage] = useState<AuthStage>("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationEmail, setVerificationEmail] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  const refreshCurrentUser = useCallback(async () => {
    const { data, error } = await getCurrentUser();
    if (error) {
      setCurrentUser(null);
      return null;
    }

    setCurrentUser(data);
    return data;
  }, []);

  useEffect(() => {
    void refreshCurrentUser();
  }, [refreshCurrentUser]);

  const handleAuth = useCallback(async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setAuthMessage("Email and password are required.");
      return;
    }

    setAuthBusy(true);
    setAuthMessage(null);

    const { error } =
      authMode === "signUp"
        ? await signUpWithEmailPassword(trimmedEmail, password)
        : await signInWithEmailPassword(trimmedEmail, password);

    if (error) {
      setAuthBusy(false);
      if (authMode === "signIn" && isVerificationRequiredError(error.message)) {
        setVerificationEmail(trimmedEmail);
        setAuthStage("verify");
        setAuthMessage(
          "Email verification required. Enter the code sent to your inbox."
        );
        return;
      }
      setAuthMessage(error.message ?? "Authentication failed.");
      return;
    }

    const nextUser = await refreshCurrentUser();
    setPassword("");
    setAuthBusy(false);

    if (authMode === "signUp" && !nextUser) {
      setVerificationEmail(trimmedEmail);
      setAuthStage("verify");
      setAuthMessage("We sent a verification code. Enter it below.");
    }
  }, [authMode, email, password, refreshCurrentUser]);

  const handleVerifyEmail = useCallback(async () => {
    const trimmedEmail = verificationEmail.trim().toLowerCase();
    const code = verificationCode.trim();

    if (!trimmedEmail || !code) {
      setAuthMessage("Email and verification code are required.");
      return;
    }

    setAuthBusy(true);
    setAuthMessage(null);

    const { error } = await verifyEmail(trimmedEmail, code);
    if (error) {
      setAuthBusy(false);
      setAuthMessage(error.message ?? "Failed to verify email.");
      return;
    }

    const nextUser = await refreshCurrentUser();
    setAuthBusy(false);
    setVerificationCode("");

    if (nextUser) {
      setAuthStage("auth");
      return;
    }

    setAuthStage("auth");
    setAuthMode("signIn");
    setPassword("");
    setAuthMessage("Email verified. Sign in with your email and password.");
  }, [refreshCurrentUser, verificationCode, verificationEmail]);

  const handleResendCode = useCallback(async () => {
    const trimmedEmail = verificationEmail.trim().toLowerCase();
    if (!trimmedEmail) {
      setAuthMessage("Enter the email address you signed up with.");
      return;
    }

    setAuthBusy(true);
    setAuthMessage(null);

    const { error } = await resendVerificationEmail(trimmedEmail);
    setAuthBusy(false);
    if (error) {
      setAuthMessage(error.message ?? "Failed to resend verification code.");
      return;
    }

    setAuthMessage("Verification code sent again. Check your inbox.");
  }, [verificationEmail]);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    const { error } = await signOut();
    if (error) {
      setAuthMessage(error.message ?? "Failed to sign out.");
      setAuthBusy(false);
      return false;
    }

    setCurrentUser(null);
    setAuthBusy(false);
    return true;
  }, []);

  const toggleAuthMode = useCallback(() => {
    setAuthMode((prev) => (prev === "signIn" ? "signUp" : "signIn"));
    setAuthStage("auth");
    setAuthMessage(null);
    setPassword("");
  }, []);

  const backToSignIn = useCallback(() => {
    setAuthStage("auth");
    setAuthMode("signIn");
    setVerificationCode("");
    setAuthMessage(null);
  }, []);

  return useMemo(
    () => ({
      currentUser,
      authMode,
      authStage,
      email,
      password,
      verificationCode,
      verificationEmail,
      authBusy,
      authMessage,
      setEmail,
      setPassword,
      setVerificationCode,
      setVerificationEmail,
      handleAuth,
      handleVerifyEmail,
      handleResendCode,
      handleSignOut,
      toggleAuthMode,
      backToSignIn,
      refreshCurrentUser,
    }),
    [
      authBusy,
      authMessage,
      authMode,
      authStage,
      backToSignIn,
      currentUser,
      email,
      handleAuth,
      handleResendCode,
      handleSignOut,
      handleVerifyEmail,
      password,
      refreshCurrentUser,
      toggleAuthMode,
      verificationCode,
      verificationEmail,
    ]
  );
};
