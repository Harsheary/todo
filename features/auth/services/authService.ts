import { insforge } from "../../../lib/insforge";
import type { AuthUser } from "../types";

type ServiceError = { message?: string } | null;

const toAuthUser = (data: unknown): AuthUser | null => {
  if (!data || typeof data !== "object") {
    return null;
  }

  const source =
    "user" in data ? (data as { user?: unknown }).user ?? null : data;
  if (!source || typeof source !== "object") {
    return null;
  }

  const id = (source as { id?: unknown }).id;
  if (typeof id !== "string") {
    return null;
  }

  const email = (source as { email?: unknown }).email;
  return {
    id,
    email: typeof email === "string" ? email : null,
  };
};

export const getCurrentUser = async (): Promise<{
  data: AuthUser | null;
  error: ServiceError;
}> => {
  const { data, error } = await insforge.auth.getCurrentUser();
  if (error) {
    return { data: null, error };
  }
  return { data: toAuthUser(data), error: null };
};

export const signUpWithEmailPassword = async (
  email: string,
  password: string
): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.auth.signUp({ email, password });
  return { error };
};

export const signInWithEmailPassword = async (
  email: string,
  password: string
): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.auth.signInWithPassword({ email, password });
  return { error };
};

export const verifyEmail = async (
  email: string,
  otp: string
): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.auth.verifyEmail({ email, otp });
  return { error };
};

export const resendVerificationEmail = async (
  email: string
): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.auth.resendVerificationEmail({ email });
  return { error };
};

export const signOut = async (): Promise<{ error: ServiceError }> => {
  const { error } = await insforge.auth.signOut();
  return { error };
};
