"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PasswordResetRequestSchema,
  PasswordUpdateSchema,
} from "../../lib/auth/schemas.ts";
import {
  buildPasswordResetRedirectUrl,
  classifyPasswordResetError,
} from "../../lib/auth/resetHelpers.ts";
import { createClient } from "../../lib/supabase/client.ts";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode");
  const authError = searchParams.get("error");
  const isUpdateMode = mode === "update";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(
    authError === "auth_exchange_failed"
      ? "This password reset link is invalid or has expired. Please request a new one."
      : null
  );
  const [requestSent, setRequestSent] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionValid, setSessionValid] = useState<boolean | null>(
    isUpdateMode ? null : true
  );

  useEffect(() => {
    if (!isUpdateMode) return;

    let cancelled = false;
    async function verifyRecoverySession() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getUser();
        if (cancelled) return;
        if (error || !data.user) {
          setSessionValid(false);
          setErrorMsg(
            "This password reset link is invalid or has expired. Please request a new one."
          );
        } else {
          setSessionValid(true);
        }
      } catch {
        if (!cancelled) {
          setSessionValid(false);
          setErrorMsg("Unable to verify reset session. Please request a new reset link.");
        }
      }
    }

    verifyRecoverySession();
    return () => {
      cancelled = true;
    };
  }, [isUpdateMode]);

  async function handleRequestReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = PasswordResetRequestSchema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const redirectTo = buildPasswordResetRedirectUrl();

      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo,
      });

      const classified = classifyPasswordResetError(
        error
          ? {
              status: error.status,
              code: error.code,
              message: error.message,
            }
          : null
      );

      if (classified.shouldShowRetryError && classified.message) {
        setErrorMsg(classified.message);
        return;
      }

      // Always show the same confirmation message to avoid email enumeration
      setRequestSent(true);
    } catch {
      setErrorMsg("A network error occurred while requesting a password reset. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdatePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = PasswordUpdateSchema.safeParse({ password, confirmPassword });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please enter a valid password.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        setErrorMsg(
          "Could not update your password. Your reset link may have expired — please request a new one."
        );
        setLoading(false);
        return;
      }

      setUpdateSuccess(true);
    } catch {
      setErrorMsg("A network error occurred while updating your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (requestSent) {
    return (
      <div className="space-y-4 text-center">
        <div className="w-12 h-12 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 mx-auto flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-white">Check Your Inbox</h2>
        <p className="text-sm text-slate-400">
          If an account exists for <span className="text-slate-200 font-medium">{email}</span>, a password reset link has been sent.
        </p>
        <Link
          href="/login"
          className="inline-block mt-2 text-xs font-semibold uppercase tracking-wider text-teal-400 hover:text-teal-300 underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </div>
    );
  }

  if (updateSuccess) {
    return (
      <div className="space-y-4 text-center">
        <div className="w-12 h-12 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 mx-auto flex items-center justify-center">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-white">Password Updated</h2>
        <p className="text-sm text-slate-400">
          Your password has been updated. You can now continue to your dashboard.
        </p>
        <Link
          href="/dashboard"
          className="inline-block w-full py-3 px-4 rounded-xl font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 transition-colors"
        >
          Go to Dashboard
        </Link>
      </div>
    );
  }

  if (isUpdateMode) {
    if (sessionValid === null) {
      return (
        <div className="py-8 text-center text-sm text-slate-400">
          Verifying reset link...
        </div>
      );
    }

    if (sessionValid === false) {
      return (
        <div className="space-y-4 text-center">
          <div
            role="alert"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm text-left"
          >
            {errorMsg ?? "This password reset link is invalid or has expired."}
          </div>
          <Link
            href="/reset"
            className="inline-block w-full py-3 px-4 rounded-xl font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 transition-colors"
          >
            Request New Reset Link
          </Link>
        </div>
      );
    }

    return (
      <form onSubmit={handleUpdatePassword} className="space-y-4" noValidate>
        {errorMsg && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm"
          >
            {errorMsg}
          </div>
        )}

        <div>
          <label
            htmlFor="new-password"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
          >
            New Password (Min 8 characters, max 72 UTF-8 bytes)
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-password"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
          >
            Confirm New Password
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-xl font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {loading ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestReset} className="space-y-4" noValidate>
      {errorMsg && (
        <div
          role="alert"
          aria-live="polite"
          className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm"
        >
          {errorMsg}
        </div>
      )}

      <div>
        <label
          htmlFor="reset-email"
          className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2"
        >
          Email Address
        </label>
        <input
          id="reset-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="learner@example.com"
          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 px-4 rounded-xl font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {loading ? "Sending Reset Link..." : "Send Reset Link"}
      </button>

      <div className="pt-2 text-center text-xs text-slate-400">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="text-teal-400 hover:text-teal-300 font-medium underline underline-offset-4"
        >
          Back to Sign In
        </Link>
      </div>
    </form>
  );
}

