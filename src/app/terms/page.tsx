import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Service (Provisional) | PyQuest",
  description: "Provisional terms of service, educational disclaimers, and acceptable use rules for PyQuest.",
};

export default function TermsPage() {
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
            <Link href="/privacy">
              <Button variant="ghost" size="sm">Privacy</Button>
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
            Terms of Service (Provisional Outline)
          </h1>
          <p className="mt-2 text-sm text-[var(--stone-600)] leading-relaxed">
            This page summarizes operational terms and educational disclaimers from our provisional terms outline. Formal legal review is required before public launch.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>1. Educational Purpose &amp; Grading Disclaimers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• <strong>Browser Practice Checks (Tier A):</strong> Python execution and test checks run in your browser via Pyodide. Tests ship with the content and are readable by learners.</p>
            <p>• <strong>Self-Reported Progress (Tier B):</strong> XP and completions are personal motivational records, not accredited academic credentials, verified exam results, or cheat-proof grading.</p>
            <p>• <strong>No Public Leaderboards in MVP:</strong> Competitive rankings and verified certificates are deferred until isolated server-side grading (Tier C) exists.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Eligibility &amp; Account Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• <strong>Age Gate (Pending Decision D1):</strong> Cloud accounts currently require an explicit 18+ declaration during preview. Learners under 18 may practice in Guest Mode without creating a cloud account.</p>
            <p>• <strong>Pseudonymous Display Names:</strong> Accounts use system-generated or filtered pseudonyms (3–24 alphanumeric/underscore characters). Do not use your real name or offensive handles.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>3. Acceptable Use &amp; Availability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• Do not attempt to flood, abuse, or bypass platform API endpoints, rate limits, or browser sandbox boundaries.</p>
            <p>• PyQuest is provided &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; without warranties. You may delete your account at any time from <Link href="/profile" className="text-[var(--mint-700)] underline">Profile &amp; Settings</Link>.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

