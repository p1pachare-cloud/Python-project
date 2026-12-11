import { validatePublicSupabaseEnv } from "../supabase/env.ts";

/**
 * Builds the password reset redirect URL using the Zod-validated NEXT_PUBLIC_APP_URL
 * instead of trusting arbitrary browser origins.
 */
export function buildPasswordResetRedirectUrl(appUrl?: string): string {
  const validated = validatePublicSupabaseEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: appUrl ?? process.env.NEXT_PUBLIC_APP_URL,
  });

  const base = new URL(validated.NEXT_PUBLIC_APP_URL);
  return `${base.origin}/auth/callback?next=${encodeURIComponent("/reset?mode=update")}`;
}

export interface ResetErrorLike {
  status?: number;
  code?: string;
  message?: string;
}

/**
 * Classifies Supabase resetPasswordForEmail errors without leaking account existence.
 * Rate-limit (429) and service outage (5xx) errors surface a generic retry message;
 * all other responses fall through to the generic confirmation screen.
 */
export function classifyPasswordResetError(error: ResetErrorLike | null | undefined): {
  shouldShowRetryError: boolean;
  message?: string;
} {
  if (!error) {
    return { shouldShowRetryError: false };
  }

  const status = error.status ?? 0;
  const code = (error.code ?? "").toLowerCase();
  const msg = (error.message ?? "").toLowerCase();

  const isRateLimited =
    status === 429 ||
    code === "over_email_send_rate_limit" ||
    msg.includes("rate limit") ||
    msg.includes("too many requests");

  const isServiceOutage = status >= 500;

  if (isRateLimited || isServiceOutage) {
    return {
      shouldShowRetryError: true,
      message:
        "Password reset is temporarily unavailable due to high demand or a service issue. Please wait a moment and try again.",
    };
  }

  return { shouldShowRetryError: false };
}

