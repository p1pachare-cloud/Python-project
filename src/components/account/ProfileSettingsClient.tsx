"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ProfileUpdateSchema } from "../../lib/auth/schemas.ts";
import type { Profile } from "../../lib/supabase/types.ts";

const AVATAR_PRESETS = [
  { id: "default_coder", label: "Default Coder" },
  { id: "python_owl", label: "Python Owl" },
  { id: "mint_fox", label: "Mint Fox" },
  { id: "terminal_lynx", label: "Terminal Lynx" },
];

const COMMON_TIMEZONES = [
  "UTC",
  "Asia/Kolkata",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
];

export interface ProfileSettingsClientProps {
  initialProfile: Profile;
  userEmail: string | null;
}

export function ProfileSettingsClient({
  initialProfile,
  userEmail,
}: ProfileSettingsClientProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialProfile.display_name);
  const [avatarId, setAvatarId] = useState(initialProfile.avatar_id);
  const [timezone, setTimezone] = useState(initialProfile.timezone);

  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [exportLoading, setExportLoading] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleteChecked, setDeleteChecked] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleSaveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaveMessage(null);
    setSaveError(null);

    const parsed = ProfileUpdateSchema.safeParse({
      display_name: displayName.trim(),
      avatar_id: avatarId.trim(),
      timezone: timezone.trim(),
    });

    if (!parsed.success) {
      setSaveError(parsed.error.issues[0]?.message ?? "Invalid profile values.");
      return;
    }

    setSaveLoading(true);
    try {
      const res = await fetch("/api/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const data = (await res.json()) as {
        profile?: Profile;
        error?: { message?: string };
      };

      if (!res.ok || !data.profile) {
        setSaveError(data.error?.message ?? "Failed to update profile.");
        return;
      }

      setDisplayName(data.profile.display_name);
      setAvatarId(data.profile.avatar_id);
      setTimezone(data.profile.timezone);
      setSaveMessage("Profile settings saved.");
      router.refresh();
    } catch {
      setSaveError("Network error while saving profile settings.");
    } finally {
      setSaveLoading(false);
    }
  }

  async function handleExportData() {
    setExportError(null);
    setExportLoading(true);
    try {
      const res = await fetch("/api/account/export", {
        method: "POST",
      });

      if (!res.ok) {
        const errData = (await res.json()) as { error?: { message?: string } };
        setExportError(errData.error?.message ?? "Failed to export account data.");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "pyquest-account-export.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setExportError("Network error while exporting account data.");
    } finally {
      setExportLoading(false);
    }
  }

  async function handleDeleteAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setDeleteError(null);

    if (!deleteChecked || deleteConfirmText.trim() !== "DELETE") {
      setDeleteError("Please check the confirmation box and type DELETE to proceed.");
      return;
    }

    setDeleteLoading(true);
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: true }),
      });

      const data = (await res.json()) as {
        deleted?: boolean;
        error?: { message?: string };
      };

      if (!res.ok || !data.deleted) {
        setDeleteError(data.error?.message ?? "Account deletion failed.");
        return;
      }

      router.push("/login?deleted=1");
      router.refresh();
    } catch {
      setDeleteError("Network error while attempting account deletion.");
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Profile Settings Form */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white">Profile Preferences</h2>
          <p className="text-xs text-slate-400 mt-1">
            Email: <span className="text-slate-200">{userEmail ?? "Unavailable"}</span> • Age Band:{" "}
            <span className="font-mono text-slate-300">{initialProfile.age_band}</span> (read-only)
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4" noValidate>
          {saveError && (
            <div role="alert" aria-live="polite" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {saveError}
            </div>
          )}
          {saveMessage && (
            <div role="status" aria-live="polite" className="p-3.5 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 text-sm">
              {saveMessage}
            </div>
          )}

          <div>
            <label htmlFor="profile-display-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Display Name (Pseudonym)
            </label>
            <input
              id="profile-display-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
            <p className="mt-1 text-xs text-slate-500">
              3–24 alphanumeric characters or underscores.
            </p>
          </div>

          <div>
            <label htmlFor="profile-avatar" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Avatar
            </label>
            <select
              id="profile-avatar"
              value={avatarId}
              onChange={(e) => setAvatarId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            >
              {AVATAR_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label} ({preset.id})
                </option>
              ))}
              {!AVATAR_PRESETS.some((p) => p.id === avatarId) && (
                <option value={avatarId}>{avatarId}</option>
              )}
            </select>
          </div>

          <div>
            <label htmlFor="profile-timezone" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Timezone
            </label>
            <select
              id="profile-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
            >
              {COMMON_TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
              {!COMMON_TIMEZONES.includes(timezone) && (
                <option value={timezone}>{timezone}</option>
              )}
            </select>
          </div>

          <button
            type="submit"
            disabled={saveLoading}
            className="px-5 py-3 rounded-xl font-medium text-slate-950 bg-teal-400 hover:bg-teal-300 disabled:opacity-50 transition-colors"
          >
            {saveLoading ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </section>

      {/* Data Export */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white">Export Your Data</h2>
          <p className="text-xs text-slate-400 mt-1">
            Download a JSON copy of your currently stored profile and account metadata.
          </p>
        </div>

        {exportError && (
          <div role="alert" aria-live="polite" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
            {exportError}
          </div>
        )}

        <button
          type="button"
          onClick={handleExportData}
          disabled={exportLoading}
          className="px-5 py-2.5 rounded-xl font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-50 transition-colors"
        >
          {exportLoading ? "Preparing Export..." : "Download JSON Export"}
        </button>
      </section>

      {/* Account Deletion */}
      <section className="bg-slate-900 border border-rose-900/50 rounded-2xl p-6 md:p-8 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-rose-300">Delete Account</h2>
          <p className="text-xs text-slate-400 mt-1">
            Permanently deletes your PyQuest account and profile record and signs you out. This action cannot be undone.
          </p>
        </div>

        <form onSubmit={handleDeleteAccount} className="space-y-4" noValidate>
          {deleteError && (
            <div role="alert" aria-live="polite" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
              {deleteError}
            </div>
          )}

          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={deleteChecked}
              onChange={(e) => setDeleteChecked(e.target.checked)}
              className="mt-1 w-4 h-4 rounded bg-slate-950 border-slate-700 text-rose-500 focus:ring-rose-500"
            />
            <span className="text-xs text-slate-300 leading-normal">
              I understand that deleting my account permanently removes my profile and cannot be undone.
            </span>
          </label>

          <div>
            <label htmlFor="delete-confirm-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Type DELETE to confirm
            </label>
            <input
              id="delete-confirm-input"
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full max-w-xs px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <button
            type="submit"
            disabled={deleteLoading || !deleteChecked || deleteConfirmText.trim() !== "DELETE"}
            className="px-5 py-2.5 rounded-xl font-medium text-white bg-rose-700 hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {deleteLoading ? "Deleting Account..." : "Permanently Delete Account"}
          </button>
        </form>
      </section>
    </div>
  );
}

