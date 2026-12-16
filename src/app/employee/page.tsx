"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { fetchDevelopmentGoals, fetchEmployeeReviews, updateGoalStatus } from "@/lib/data-service";
import { AIGrowthInsightsResult, DevelopmentGoal, GoalStatus, Review } from "@/types";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  ArrowRight,
  Award,
  Calendar,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";

export default function EmployeeDashboardPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [goals, setGoals] = useState<DevelopmentGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<AIGrowthInsightsResult | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    async function load() {
      try {
        const [data, empGoals] = await Promise.all([
          fetchEmployeeReviews(user!.id),
          fetchDevelopmentGoals(user!.id),
        ]);
        if (!active) return;
        setReviews(data);
        setGoals(empGoals);

        if (data.length > 0) {
          setInsightsLoading(true);
          const res = await fetch("/api/ai/growth-insights", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              employeeName: user!.full_name,
              reviews: data.map((r) => ({
                review_month: r.review_month,
                output_quality: r.output_quality,
                attendance: r.attendance,
                teamwork: r.teamwork,
                overall_score: r.overall_score,
                comment: r.comment,
              })),
            }),
          });
          if (res.ok && active) {
            const aiData = (await res.json()) as AIGrowthInsightsResult;
            setInsights(aiData);
          }
        }
      } finally {
        if (active) {
          setLoading(false);
          setInsightsLoading(false);
        }
      }
    }
    load();
    const handleGoalStatusChange = async (goalId: string, status: GoalStatus) => {
    await updateGoalStatus(goalId, status);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, status } : g)));
  };

  return () => {
      active = false;
    };
  }, [user]);

  const latest = reviews[0] ?? null;
  const previous = reviews[1] ?? null;

  const trendDelta = useMemo(() => {
    if (!latest || !previous) return null;
    return Number((Number(latest.overall_score) - Number(previous.overall_score)).toFixed(2));
  }, [latest, previous]);

  const chartData = useMemo(() => {
    return [...reviews]
      .sort((a, b) => a.review_month.localeCompare(b.review_month))
      .map((r) => ({
        month: r.review_month.slice(0, 7),
        overall: Number(r.overall_score),
        quality: r.output_quality,
        attendance: r.attendance,
        teamwork: r.teamwork,
      }));
  }, [reviews]);

  const handleGoalStatusChange = async (goalId: string, status: GoalStatus) => {
    await updateGoalStatus(goalId, status);
    setGoals((prev) => prev.map((g) => (g.id === goalId ? { ...g, status } : g)));
  };

  return (
    <AppShell
      requiredRole="employee"
      title="Your Growth Journey"
      subtitle="Personal monthly evaluations, trends, and Crystal AI growth insights"
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 text-white p-6 sm:p-8 shadow-elevated flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-medium uppercase tracking-wider text-electric-400">
              {user?.department} · {user?.employee_code}
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Welcome back, {user?.full_name}
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              Track your monthly progress across Output Quality, Attendance, and Teamwork.
            </p>
          </div>
          <Link
            href="/employee/timeline"
            className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-500 text-white px-4 py-2.5 text-sm font-medium shrink-0 transition-colors"
          >
            View Full Timeline
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Top Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
              <span>Latest Score</span>
              <Award className="h-4 w-4 text-electric-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : latest ? Number(latest.overall_score).toFixed(2) : "—"}
              {latest && <span className="text-base text-slate-400"> / 5</span>}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {latest ? `Cycle ${latest.review_month.slice(0, 7)}` : "No reviews yet"}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
              <span>Previous Month</span>
              <Calendar className="h-4 w-4 text-slate-400" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : previous ? Number(previous.overall_score).toFixed(2) : "—"}
              {previous && <span className="text-base text-slate-400"> / 5</span>}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {previous ? `Cycle ${previous.review_month.slice(0, 7)}` : "Awaiting history"}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
              <span>Monthly Trend</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {trendDelta === null
                ? "—"
                : `${trendDelta > 0 ? "+" : ""}${trendDelta.toFixed(2)}`}
            </div>
            <p className="mt-1 text-xs text-slate-500">vs. previous review</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
              <span>Completed Reviews</span>
              <Target className="h-4 w-4 text-electric-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : reviews.length}
            </div>
            <p className="mt-1 text-xs text-slate-500">Total recorded cycles</p>
          </div>
        </div>

        {/* 3 Dimension Score Cards */}
        {latest && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { label: "Output Quality", score: latest.output_quality, desc: "Accuracy, consistency & delivery" },
              { label: "Attendance", score: latest.attendance, desc: "Punctuality & reliability" },
              { label: "Teamwork", score: latest.teamwork, desc: "Collaboration & communication" },
            ].map((dim) => (
              <div
                key={dim.label}
                className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-navy-900">{dim.label}</span>
                  <span className="text-sm font-bold text-electric-600">{dim.score} / 5</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-electric-600 transition-all"
                    style={{ width: `${(dim.score / 5) * 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">{dim.desc}</p>
              </div>
            ))}
          </div>
        )}

        {/* Trend Chart + AI Growth Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card">
            <h3 className="text-sm font-semibold text-navy-900">Monthly Performance Trend</h3>
            <p className="text-xs text-slate-500 mb-4">Overall score progression over time</p>
            {chartData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-sm text-slate-400">
                No review history available yet.
              </div>
            ) : (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
                    <YAxis domain={[1, 5]} tick={{ fontSize: 12, fill: "#64748b" }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="overall"
                      name="Overall Score"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#0B1528" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-white border border-electric-200/80 p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-electric-50 text-electric-600">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-navy-900">
                  Crystal AI — Personal Growth Insights
                </h3>
                <p className="text-[11px] text-slate-500">AI-assisted analysis of your reviews</p>
              </div>
            </div>

            {insightsLoading ? (
              <p className="text-xs text-slate-500">Analyzing your performance history...</p>
            ) : !insights ? (
              <p className="text-xs text-slate-500">
                Complete at least one monthly review to unlock personalized growth insights.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="text-navy-900 font-medium leading-relaxed">{insights.overview}</p>
                <p className="text-slate-600 bg-slate-50 rounded-xl p-2.5">
                  {insights.latestVsPrevious}
                </p>
                {insights.nextMonthActions.length > 0 && (
                  <div>
                    <div className="font-semibold text-navy-900 mb-1">Next-Month Actions</div>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600">
                      {insights.nextMonthActions.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Personal Development Goals */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Personal Development Goals</h3>
              <p className="text-xs text-slate-500">
                Track progress on goals assigned from your monthly reviews
              </p>
            </div>
          </div>

          {goals.length === 0 ? (
            <p className="text-xs text-slate-500">No development goals assigned yet.</p>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-electric-700 bg-electric-50 px-2 py-0.5 rounded-md">
                        {goal.dimension}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Target: {goal.target_month.slice(0, 7)}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-navy-900">{goal.title}</h4>
                    <p className="text-xs text-slate-600">{goal.description}</p>
                  </div>

                  <select
                    aria-label={`Status for ${goal.title}`}
                    value={goal.status}
                    onChange={(e) =>
                      handleGoalStatusChange(goal.id, e.target.value as GoalStatus)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900 focus:border-electric-500 focus:outline-none"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
