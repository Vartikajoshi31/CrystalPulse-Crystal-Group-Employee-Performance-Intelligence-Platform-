"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { createReview, fetchEmployees } from "@/lib/data-service";
import { AIFeedbackResult, Employee } from "@/types";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Sparkles,
  Send,
  ArrowLeft,
} from "lucide-react";

const RATING_LABELS: Record<number, string> = {
  1: "Needs Improvement",
  2: "Below Expectations",
  3: "Meets Expectations",
  4: "Exceeds Expectations",
  5: "Outstanding",
};

const DIMENSIONS = [
  {
    key: "output_quality" as const,
    title: "Output Quality",
    description: "Measures work quality, accuracy, consistency, and delivery.",
  },
  {
    key: "attendance" as const,
    title: "Attendance",
    description: "Measures punctuality, reliability, and attendance consistency.",
  },
  {
    key: "teamwork" as const,
    title: "Teamwork",
    description: "Measures collaboration, communication, and contribution to the team.",
  },
];

function MonthlyReviewContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const preselectedEmployee = searchParams.get("employeeId") ?? "";

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeeId, setEmployeeId] = useState(preselectedEmployee);
  const [reviewMonth, setReviewMonth] = useState("2026-12");
  const [scores, setScores] = useState<{
    output_quality: number | null;
    attendance: number | null;
    teamwork: number | null;
  }>({
    output_quality: null,
    attendance: null,
    teamwork: null,
  });

  const [notes, setNotes] = useState("");
  const [comment, setComment] = useState("");
  const [aiResult, setAiResult] = useState<AIFeedbackResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchEmployees()
      .then((list) => setEmployees(list.filter((e) => e.role === "employee")))
      .catch(() => {});
  }, []);

  const selectedEmployee = employees.find((e) => e.id === employeeId);

  const handleGenerateAI = async () => {
    setAiError(null);
    if (!selectedEmployee) {
      setAiError("Please select an employee first.");
      return;
    }
    if (!scores.output_quality || !scores.attendance || !scores.teamwork) {
      setAiError("Please score all three dimensions (1–5) before generating AI feedback.");
      return;
    }

    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/review-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeName: selectedEmployee.full_name,
          designation: selectedEmployee.designation,
          department: selectedEmployee.department,
          reviewMonth,
          outputQuality: scores.output_quality,
          attendance: scores.attendance,
          teamwork: scores.teamwork,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate AI feedback.");
      }
      setAiResult(data as AIFeedbackResult);
      if (!comment.trim()) {
        setComment(data.employeeFeedback);
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : "AI service unavailable.");
    } finally {
      setAiLoading(false);
    }
  };

  const validateForm = (): string | null => {
    if (!employeeId) return "Please select an employee.";
    if (!reviewMonth) return "Please select a review month.";
    if (!scores.output_quality || !scores.attendance || !scores.teamwork) {
      return "All three performance dimension scores (1–5) are required.";
    }
    if (comment.trim().length < 10) {
      return "Overall written review comment must be at least 10 characters.";
    }
    return null;
  };

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const err = validateForm();
    if (err) {
      setSubmitError(err);
      return;
    }
    setShowPreview(true);
  };

  const handleConfirmSubmit = async () => {
    if (!user || !scores.output_quality || !scores.attendance || !scores.teamwork) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await createReview({
        employee_id: employeeId,
        manager_id: user.id,
        review_month: `${reviewMonth}-01`,
        output_quality: scores.output_quality,
        attendance: scores.attendance,
        teamwork: scores.teamwork,
        comment: comment.trim(),
        ai_summary: aiResult?.summary ?? null,
        ai_strengths: aiResult?.strengths ?? [],
        ai_improvements: aiResult?.improvements ?? [],
        ai_goals: aiResult?.goals ?? [],
      });
      setSubmitted(true);
      setShowPreview(false);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save review.");
      setShowPreview(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AppShell requiredRole="manager" title="Monthly Performance Review">
        <div className="max-w-xl mx-auto mt-10 rounded-2xl bg-white border border-slate-200 p-8 text-center shadow-card space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-semibold text-navy-900">Review Submitted Successfully</h2>
          <p className="text-sm text-slate-500">
            The {reviewMonth} performance evaluation for{" "}
            <span className="font-medium text-navy-900">{selectedEmployee?.full_name}</span> has
            been saved.
          </p>
          <div className="pt-4 flex items-center justify-center gap-3">
            <Link
              href="/manager"
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Back to Dashboard
            </Link>
            <button
              onClick={() => {
                setSubmitted(false);
                setEmployeeId("");
                setScores({ output_quality: null, attendance: null, teamwork: null });
                setNotes("");
                setComment("");
                setAiResult(null);
              }}
              className="rounded-xl bg-electric-600 hover:bg-electric-700 text-white px-4 py-2.5 text-sm font-medium"
            >
              Review Another Employee
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      requiredRole="manager"
      title="Monthly Performance Review"
      subtitle="Evaluate team members across 3 core dimensions with Crystal AI assistance"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/manager"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Team Overview
        </Link>

        <form onSubmit={handlePreview} className="space-y-6">
          {submitError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Employee & Month Selection */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card grid sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label htmlFor="emp-select" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Select Employee *
              </label>
              <select
                id="emp-select"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
              >
                <option value="">Choose a team member...</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.full_name} ({e.employee_code} · {e.department})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="review-month" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Review Month *
              </label>
              <input
                id="review-month"
                type="month"
                value={reviewMonth}
                onChange={(e) => setReviewMonth(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 3 Performance Dimensions */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card space-y-6">
            <div>
              <h2 className="text-base font-semibold text-navy-900">Performance Dimensions</h2>
              <p className="text-xs text-slate-500">
                1 = Needs Improvement · 2 = Below Expectations · 3 = Meets Expectations · 4 = Exceeds Expectations · 5 = Outstanding
              </p>
            </div>

            <div className="space-y-5">
              {DIMENSIONS.map((dim) => {
                const current = scores[dim.key];
                return (
                  <div
                    key={dim.key}
                    className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-navy-900">{dim.title}</h3>
                        <p className="text-xs text-slate-500">{dim.description}</p>
                      </div>
                      {current !== null && (
                        <span className="inline-flex items-center rounded-lg bg-electric-50 px-2.5 py-1 text-xs font-semibold text-electric-700">
                          {current}/5 — {RATING_LABELS[current]}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((val) => {
                        const selected = current === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setScores((s) => ({ ...s, [dim.key]: val }))}
                            className={`rounded-xl py-2.5 px-2 text-center border transition-all ${
                              selected
                                ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                                : "bg-white text-navy-900 border-slate-200 hover:border-electric-500"
                            }`}
                          >
                            <div className="text-sm font-semibold">{val}</div>
                            <div
                              className={`text-[10px] truncate ${
                                selected ? "text-slate-300" : "text-slate-400"
                              }`}
                            >
                              {RATING_LABELS[val].split(" ")[0]}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Crystal AI Feedback Assistant */}
          <div className="rounded-2xl bg-white border border-electric-200/80 p-6 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric-50 text-electric-600">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-navy-900">
                    Crystal AI — Performance Review Intelligence
                  </h2>
                  <p className="text-xs text-slate-500">
                    Enter rough notes below and let Crystal AI structure evidence-based feedback.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateAI}
                disabled={aiLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-4 py-2 text-xs font-medium transition-colors disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5 text-electric-400" />
                {aiLoading ? "Analyzing..." : "Generate AI Feedback"}
              </button>
            </div>

            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Rough manager notes (e.g., Delivered Q4 API on time, helped QA with regression tests, missed two morning standups)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none"
            />

            {aiError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                {aiError}
              </div>
            )}

            {aiResult && (
              <div className="rounded-xl border border-electric-200 bg-electric-50/40 p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-100 px-2.5 py-0.5 font-semibold text-electric-700">
                    <Sparkles className="h-3 w-3" />
                    AI-Assisted Draft (Review &amp; Edit Below)
                  </span>
                  {aiResult.isFallback && (
                    <span className="text-slate-500">Offline/Fallback Mode</span>
                  )}
                </div>
                {aiResult.insufficientEvidenceNote && (
                  <p className="text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {aiResult.insufficientEvidenceNote}
                  </p>
                )}
                <p className="text-navy-900 font-medium">{aiResult.summary}</p>
                <div className="grid sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <div className="font-semibold text-navy-900 mb-1">Key Strengths</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                      {aiResult.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-navy-900 mb-1">Improvement Areas</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                      {aiResult.improvements.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-navy-900 mb-1">Next-Month Goals</div>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                      {aiResult.goals.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Final Written Comment */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card space-y-2">
            <label htmlFor="final-comment" className="block text-sm font-semibold text-navy-900">
              Employee-Facing Review Comment *
            </label>
            <p className="text-xs text-slate-500">
              This is the official feedback shared with the employee. You can edit AI-generated text before submitting.
            </p>
            <textarea
              id="final-comment"
              rows={4}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write constructive, specific feedback for the employee..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white px-6 py-2.5 text-sm font-medium shadow-sm transition-colors"
            >
              <Eye className="h-4 w-4" />
              Preview &amp; Submit Review
            </button>
          </div>
        </form>

        {/* Preview Modal */}
        {showPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated space-y-4">
              <h3 className="text-lg font-semibold text-navy-900">Confirm Monthly Review</h3>
              <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Employee</span>
                  <span className="font-medium text-navy-900">{selectedEmployee?.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Month</span>
                  <span className="font-medium text-navy-900">{reviewMonth}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Output Quality / Attendance / Teamwork</span>
                  <span className="font-semibold text-electric-700">
                    {scores.output_quality} / {scores.attendance} / {scores.teamwork}
                  </span>
                </div>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 max-h-32 overflow-y-auto">
                {comment}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmSubmit}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-5 py-2 text-sm font-medium disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Saving..." : "Confirm & Save"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function MonthlyReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Loading review workspace...
        </div>
      }
    >
      <MonthlyReviewContent />
    </Suspense>
  );
}
