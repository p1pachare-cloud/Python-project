import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Notice (Provisional) | PyQuest",
  description: "Provisional privacy outline and data minimization commitments for PyQuest.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--stone-50)]">
      <header className="border-b border-[var(--stone-200)] bg-white py-4 px-4 sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--mint-500)] font-mono text-sm font-bold text-[var(--mint-950)]">
              Py
            </span>
            <span className="font-bold text-[var(--stone-900)]">PyQuest</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/terms">
              <Button variant="ghost" size="sm">Terms</Button>
            </Link>
            <Link href="/rules">
              <Button variant="ghost" size="sm">Rules</Button>
            </Link>
            <Link href="/">
              <Button variant="secondary" size="sm">← Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div>
          <Badge variant="warning" className="mb-2">
            Provisional Draft — Subject to Legal Counsel Review
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--stone-900)]">
            Privacy Notice (Provisional Outline)
          </h1>
          <p className="mt-2 text-sm text-[var(--stone-600)] leading-relaxed">
            This page reflects engineering data-handling boundaries from our provisional privacy outline. It is not formal legal advice and does not claim verified compliance with India&apos;s DPDP Act, 2023 or other regulations prior to qualified legal review.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>1. Core Privacy Commitments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• <strong>Data Minimization:</strong> We collect only the minimum fields required for authentication and personal learning preferences.</p>
            <p>• <strong>Zero Commercial Surveillance:</strong> Zero third-party advertising SDKs, zero behavioral trackers, and zero session-recording scripts.</p>
            <p>• <strong>In-Browser Execution:</strong> Python code runs inside your browser via Pyodide in a Web Worker. Learner code is not executed on our servers.</p>
            <p>• <strong>No Third-Party AI Transfer:</strong> MVP hints and error explanations are static and authored locally; no code or profile data is sent to third-party LLM providers.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Data Inventory &amp; Pending Decisions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>
              <strong>Registered Cloud Accounts (Currently 18+ Preview):</strong> Email (stored in Supabase Auth), pseudonymous <code>display_name</code>, curated <code>avatar_id</code>, <code>timezone</code>, and server-set <code>age_band</code>.
            </p>
            <p>
              <strong>Guest / Local-Only Mode:</strong> Lesson drafts, quiz selections, challenge drafts, and practice completions are stored exclusively in browser <code>localStorage</code> with zero server transmission.
            </p>
            <p className="rounded-[var(--radius-sm)] bg-[var(--stone-100)] p-3 text-xs border border-[var(--stone-200)]">
              <strong>Pending Decision D1 (Under-18 Account Model):</strong> The final account/consent model for learners under 18 remains <strong>PENDING</strong> legal review. Cloud registration currently requires an explicit 18+ self-declaration.
            </p>
            <p className="rounded-[var(--radius-sm)] bg-[var(--stone-100)] p-3 text-xs border border-[var(--stone-200)]">
              <strong>Pending Decision D10 (Hosting Region):</strong> Final remote database hosting region and processor data-processing terms remain <strong>PENDING</strong> prior to production deployment.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3. Retention &amp; Self-Service Rights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• <strong>Account Export:</strong> Signed-in users can export their stored profile data as JSON from <Link href="/profile" className="text-[var(--mint-700)] underline">Profile &amp; Settings</Link>.</p>
            <p>• <strong>Account Deletion:</strong> Signed-in users can request account deletion from <Link href="/profile" className="text-[var(--mint-700)] underline">Profile &amp; Settings</Link> (requires explicit confirmation and server-side admin configuration).</p>
            <p>• <strong>Provisional Retention:</strong> Active account data is kept until deletion; provisional retention schedules (12-month inactivity notice, 30-day security logs/backups) are subject to legal review.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

