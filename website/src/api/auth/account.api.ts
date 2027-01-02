import { isAxiosError } from "axios";
import api from "../clients.api";

export type PasswordResetLink = { token: string; email: string };
export type VerifyEmailLink = { id: string; expires: string; signature: string };

export const requestPasswordReset = (email: string) => api.post("/auth/forgot-password", { email });

export const resetPassword = (link: PasswordResetLink, password: string) =>
  api.post("/auth/reset-password", { ...link, password, password_confirmation: password });

export const verifyEmail = (link: VerifyEmailLink) => api.post("/auth/verify-email", link);

export const resendVerification = (email: string) => api.post("/auth/verify-email/resend", { email });

/** The reason the server gave, in words a visitor can act on. */
export const accountErrorMessage = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (error.response?.status === 429) return "Too many attempts. Please wait a minute and try again.";
    const data = error.response?.data as { message?: string; errors?: Record<string, string[]> } | undefined;
    const message = Object.values(data?.errors ?? {})[0]?.[0] ?? data?.message;
    if (message && (error.response?.status ?? 500) < 500) return message;
  }
  return "Something went wrong. Please try again.";
};
