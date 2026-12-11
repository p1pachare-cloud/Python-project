import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Platform Rules & Grading | PyQuest",
  description: "How PyQuest practice checks, hints, streaks, and self-reported progress work.",
};

export default function RulesPage() {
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
            <Link href="/courses">
              <Button variant="ghost" size="sm">Courses</Button>
            </Link>
            <Link href="/challenges">
              <Button variant="ghost" size="sm">Challenges</Button>
            </Link>
            <Link href="/">
              <Button variant="secondary" size="sm">← Home</Button>
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
        <div>
          <Badge variant="mint" className="mb-2">
            Transparency &amp; Architecture
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--stone-900)]">
            Platform Rules &amp; Grading Model
          </h1>
          <p className="mt-2 text-sm text-[var(--stone-600)] leading-relaxed">
            PyQuest is designed to be honest about how code execution, hints, and progress tracking work.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>1. Practice Checks vs. Verified Grading (ADR-001)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• <strong>Tier A (Browser Practice Check):</strong> Your Python code runs locally in a Pyodide Web Worker. All test cases ship with the exercise and are readable—nothing is hidden or encrypted.</p>
            <p>• <strong>Tier B (Self-Reported Progress):</strong> Server-recorded completions (planned for Phase 7) are labeled <em>self-reported</em>. They track personal progress, not verified mastery.</p>
            <p>• <strong>Tier C (Post-MVP):</strong> Isolated server-side grading is deferred to post-MVP and is required before any public leaderboards or certificates.</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Hints, Streaks &amp; XP</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[var(--stone-700)] leading-relaxed">
            <p>• <strong>Free Hints:</strong> Progressive hints are always free and never reduce XP.</p>
            <p>• <strong>Streaks:</strong> MVP streaks count consecutive active local days with no streak freezes.</p>
            <p>• <strong>Current Preview Status:</strong> Guest Mode stores local practice XP and drafts in your browser. Server-side XP ledgers, levels, streaks, and badges will be enabled in Phase 7.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

