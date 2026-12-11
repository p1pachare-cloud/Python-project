import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "../../components/auth/ResetPasswordForm.tsx";

export const metadata: Metadata = {
  title: "Reset Password | PyQuest",
  description: "Request a password reset link or update your PyQuest password.",
};

export default function ResetPasswordPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-6">
          <Link href="/" className="inline-block text-2xl font-black tracking-tight text-white mb-2">
            Py<span className="text-teal-400">Quest</span>
          </Link>
          <h1 className="text-xl font-bold text-white tracking-tight">Reset Your Password</h1>
          <p className="text-xs text-slate-400 mt-1">
            Recover access to your PyQuest account
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-40 flex items-center justify-center text-slate-500 text-sm">
              Loading password reset...
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </main>
  );
}

