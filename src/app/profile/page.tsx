import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "../../lib/supabase/server.ts";
import type { Profile } from "../../lib/supabase/types.ts";
import { ProfileSettingsClient } from "../../components/account/ProfileSettingsClient.tsx";

export const metadata: Metadata = {
  title: "Profile & Settings | PyQuest",
  description: "Manage your PyQuest profile preferences, data export, and account lifecycle.",
};

async function ProfileContent() {
  let user: User | null = null;
  let profile: Profile | null = null;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;

    if (user) {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = profileData as unknown as Profile | null;
    }
  } catch {
    redirect("/login");
  }

  if (!user || !profile) {
    redirect("/login");
  }

  return <ProfileSettingsClient initialProfile={profile} userEmail={user.email ?? null} />;
}

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <header className="flex items-center justify-between border-b border-slate-800 pb-6">
          <Link href="/" className="text-2xl font-black tracking-tight text-white">
            Py<span className="text-teal-400">Quest</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Dashboard
            </Link>
            <form action="/auth/signout" method="POST">
              <button
                type="submit"
                className="text-xs font-semibold uppercase tracking-wider px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/60 transition-colors"
              >
                Sign Out
              </button>
            </form>
          </div>
        </header>

        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Profile &amp; Settings</h1>
          <p className="text-xs text-slate-400 mt-1">
            Update your pseudonymous display preferences or manage your account data.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-64 bg-slate-900 border border-slate-800 rounded-2xl animate-pulse" />
          }
        >
          <ProfileContent />
        </Suspense>
      </div>
    </main>
  );
}

