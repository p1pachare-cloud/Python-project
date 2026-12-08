import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getAllCourses, getModulesForCourse } from "@/lib/content/loader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Courses | PyQuest",
  description: "Browse structured Python learning tracks and start coding in your browser.",
};

export default function CoursesIndexPage() {
  const courses = getAllCourses();

  return (
    <div className="min-h-screen bg-[var(--stone-50)]">
      {/* Navigation Header */}
      <header className="border-b border-[var(--stone-200)] bg-white py-4 px-4 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--mint-500)] font-mono text-sm font-bold text-[var(--mint-950)]">
              Py
            </span>
            <span className="font-bold text-[var(--stone-900)]">PyQuest</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/challenges">
              <Button variant="ghost" size="sm">
                Challenges
              </Button>
            </Link>
            <Link href="/">
              <Button variant="secondary" size="sm">
                ← Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="mint">Curriculum</Badge>
            <span className="text-xs text-[var(--stone-500)]">
              Browser-Based Interactive Tracks
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--stone-900)]">
            Available Courses
          </h1>
          <p className="mt-2 text-base text-[var(--stone-600)]">
            Follow step-by-step Python modules with guided exercises and instant practice checks.
          </p>
        </div>

        {courses.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No Courses Available</CardTitle>
              <CardDescription>
                No published courses were found in the curriculum directory.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {courses.map((course) => {
              const modules = getModulesForCourse(course.slug);
              const lessonCount = modules.reduce((sum, mod) => sum + mod.lessons.length, 0);
              const challengeCount = modules.reduce(
                (sum, mod) => sum + (mod.challenges?.length ?? 0),
                0
              );

              return (
                <Card
                  key={course.id}
                  className="transition-colors hover:border-[var(--mint-400)]"
                >
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <Badge variant="mint">
                        {modules.length} {modules.length === 1 ? "Module" : "Modules"}
                      </Badge>
                      <span className="text-xs text-[var(--stone-500)]">
                        {lessonCount} {lessonCount === 1 ? "Lesson" : "Lessons"}
                        {challengeCount > 0
                          ? ` • ${challengeCount} ${challengeCount === 1 ? "Challenge" : "Challenges"}`
                          : ""}
                      </span>
                    </div>
                    <CardTitle className="text-xl">{course.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {course.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--stone-100)]">
                      <span className="text-xs text-[var(--stone-500)] font-mono">
                        /courses/{course.slug}
                      </span>
                      <Link href={`/courses/${course.slug}`}>
                        <Button variant="primary" size="sm">
                          Open Course Map →
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

