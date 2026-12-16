"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { fetchEmployees, fetchReviews } from "@/lib/data-service";
import { AIManagerFocusResult, Employee, EmployeeWithStats, Review } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  Filter,
  Plus,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";

const MONTHS = [
  { value: "2026-12", label: "December 2026" },
  { value: "2026-11", label: "November 2026" },
  { value: "2026-10", label: "October 2026" },
  { value: "2026-09", label: "September 2026" },
];

export default function ManagerDashboardPage() {
  const router = useRouter();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedMonth, setSelectedMonth] = useState("2026-12");
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [managerFocus, setManagerFocus] = useState<AIManagerFocusResult | null>(null);
  const [focusLoading, setFocusLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [emps, revs] = await Promise.all([fetchEmployees(), fetchReviews()]);
        if (!active) return;
        setEmployees(emps);
        setReviews(revs);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    const handleGenerateManagerFocus = async () => {
    setFocusLoading(true);
    try {
      const empMap = new Map(employees.map((e) => [e.id, e]));
      const submitted = reviews
        .filter((r) => r.status === "submitted")
        .map((r) => {
          const emp = empMap.get(r.employee_id);
          return {
            employeeName: emp?.full_name ?? "Team Member",
            department: emp?.department ?? "General",
            reviewMonth: r.review_month,
            outputQuality: r.output_quality,
            attendance: r.attendance,
            teamwork: r.teamwork,
            overallScore: Number(r.overall_score),
            comment: r.comment,
          };
        });
      const res = await fetch("/api/ai/manager-focus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviews: submitted }),
      });
      if (res.ok) {
        setManagerFocus((await res.json()) as AIManagerFocusResult);
      }
    } finally {
      setFocusLoading(false);
    }
  };

  return () => {
      active = false;
    };
  }, []);

  const enrichedEmployees: EmployeeWithStats[] = useMemo(() => {
    return employees.map((emp) => {
      const empReviews = reviews
        .filter((r) => r.employee_id === emp.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month));
      const latest = empReviews[0] ?? null;
      const completedThisMonth = empReviews.some(
        (r) => r.review_month.slice(0, 7) === selectedMonth
      );
      return {
        ...emp,
        latest_score: latest ? Number(latest.overall_score) : null,
        previous_score: empReviews[1] ? Number(empReviews[1].overall_score) : null,
        last_review_date: latest ? latest.review_month.slice(0, 7) : null,
        review_status: completedThisMonth ? "Completed" : "Pending",
        reviews_count: empReviews.length,
      };
    });
  }, [employees, reviews, selectedMonth]);

  const metrics = useMemo(() => {
    const total = employees.length;
    const completed = enrichedEmployees.filter((e) => e.review_status === "Completed").length;
    const pending = total - completed;
    const monthReviews = reviews.filter((r) => r.review_month.slice(0, 7) === selectedMonth);
    const avgScore =
      monthReviews.length > 0
        ? (
            monthReviews.reduce((acc, r) => acc + Number(r.overall_score), 0) /
            monthReviews.length
          ).toFixed(2)
        : "—";

    return { total, completed, pending, avgScore };
  }, [employees, enrichedEmployees, reviews, selectedMonth]);

  const monthlyOverviewData = useMemo(() => {
    return [...MONTHS]
      .reverse()
      .map((m) => {
        const mRevs = reviews.filter((r) => r.review_month.slice(0, 7) === m.value);
        const avg =
          mRevs.length > 0
            ? Number(
                (
                  mRevs.reduce((sum, r) => sum + Number(r.overall_score), 0) / mRevs.length
                ).toFixed(2)
              )
            : 0;
        return {
          month: m.label.split(" ")[0].slice(0, 3),
          avgScore: avg,
          count: mRevs.length,
        };
      });
  }, [reviews]);

  const distributionData = useMemo(() => {
    const buckets = [
      { range: "1.0 - 2.4", count: 0 },
      { range: "2.5 - 3.4", count: 0 },
      { range: "3.5 - 4.4", count: 0 },
      { range: "4.5 - 5.0", count: 0 },
    ];
    enrichedEmployees.forEach((e) => {
      if (e.latest_score === null) return;
      if (e.latest_score < 2.5) buckets[0].count += 1;
      else if (e.latest_score < 3.5) buckets[1].count += 1;
      else if (e.latest_score < 4.5) buckets[2].count += 1;
      else buckets[3].count += 1;
    });
    return buckets;
  }, [enrichedEmployees]);

  const departments = useMemo(() => {
    const set = new Set(employees.map((e) => e.department));
    return ["All", ...Array.from(set)];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return enrichedEmployees.filter((emp) => {
      const matchesSearch =
        emp.full_name.toLowerCase().includes(search.toLowerCase()) ||
        emp.employee_code.toLowerCase().includes(search.toLowerCase()) ||
        emp.designation.toLowerCase().includes(search.toLowerCase());
      const matchesDept = deptFilter === "All" || emp.department === deptFilter;
      const matchesStatus = statusFilter === "All" || emp.review_status === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [enrichedEmployees, search, deptFilter, statusFilter]);

  const handleGenerateManagerFocus = async () => {
    setFocusLoading(true);
    try {
      const empMap = new Map(employees.map((e) => [e.id, e]));
      const submitted = reviews
        .filter((r) => r.status === "submitted")
        .map((r) => {
          const emp = empMap.get(r.employee_id);
          return {
            employeeName: emp?.full_name ?? "Team Member",
            department: emp?.department ?? "General",
            reviewMonth: r.review_month,
            outputQuality: r.output_quality,
            attendance: r.attendance,
            teamwork: r.teamwork,
            overallScore: Number(r.overall_score),
            comment: r.comment,
          };
        });
      const res = await fetch("/api/ai/manager-focus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviews: submitted }),
      });
      if (res.ok) {
        setManagerFocus((await res.json()) as AIManagerFocusResult);
      }
    } finally {
      setFocusLoading(false);
    }
  };

  return (
    <AppShell
      requiredRole="manager"
      title="Team Performance Overview"
      subtitle="Crystal Group · 20-Member Monthly Evaluation Workspace"
    >
      <div className="space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label htmlFor="month-select" className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Review Cycle
            </label>
            <select
              id="month-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-navy-900 shadow-card focus:border-electric-500 focus:outline-none"
            >
              {MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/manager/review"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white px-4 py-2.5 text-sm font-medium shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Monthly Review
          </Link>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
              <span>Total Employees</span>
              <Users className="h-4 w-4 text-electric-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : metrics.total}
            </div>
            <p className="mt-1 text-xs text-slate-500">Across 6 departments</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
              <span>Completed ({selectedMonth})</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : metrics.completed}
            </div>
            <p className="mt-1 text-xs text-slate-500">Submitted this cycle</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
              <span>Pending Reviews</span>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : metrics.pending}
            </div>
            <p className="mt-1 text-xs text-slate-500">Awaiting evaluation</p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium uppercase tracking-wider">
              <span>Avg Team Score</span>
              <TrendingUp className="h-4 w-4 text-electric-600" />
            </div>
            <div className="mt-3 text-3xl font-semibold text-navy-900">
              {loading ? "..." : metrics.avgScore}
              {metrics.avgScore !== "—" && <span className="text-base text-slate-400"> / 5</span>}
            </div>
            <p className="mt-1 text-xs text-slate-500">Selected month average</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card">
            <h2 className="text-sm font-semibold text-navy-900">Monthly Performance Overview</h2>
            <p className="text-xs text-slate-500 mb-4">Average team score across recent cycles</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyOverviewData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar dataKey="avgScore" name="Avg Score" fill="#2563EB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card">
            <h2 className="text-sm font-semibold text-navy-900">Score Distribution</h2>
            <p className="text-xs text-slate-500 mb-4">Employees grouped by latest overall rating</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="range" tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Employees" fill="#0B1528" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Manager Focus — Crystal AI Action Intelligence */}
        <div className="rounded-2xl bg-white border border-electric-200/80 p-6 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric-50 text-electric-600">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-navy-900">
                  Manager Focus — Crystal AI Team Intelligence
                </h2>
                <p className="text-xs text-slate-500">
                  Evidence-grounded coaching insights across all submitted team reviews
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleGenerateManagerFocus}
              disabled={focusLoading || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white px-4 py-2 text-xs font-medium transition-colors disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5 text-electric-400" />
              {focusLoading ? "Analyzing Team..." : "Analyze Team Focus"}
            </button>
          </div>

          {managerFocus && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3 text-xs">
              <p className="text-sm font-medium text-navy-900">{managerFocus.headline}</p>
              <div className="grid md:grid-cols-3 gap-4 pt-1">
                <div className="rounded-xl bg-white p-3 border border-slate-100">
                  <div className="font-semibold text-navy-900 mb-1">Lowest-Scoring Dimension</div>
                  <div className="text-electric-700 font-semibold">
                    {managerFocus.lowestDimension.dimension} ({managerFocus.lowestDimension.average}/5)
                  </div>
                  <p className="text-slate-600 mt-1">{managerFocus.lowestDimension.recommendation}</p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-100">
                  <div className="font-semibold text-navy-900 mb-1">Support Needed</div>
                  {managerFocus.supportNeeded.length === 0 ? (
                    <p className="text-slate-500">No employees below 3.5 in recent reviews.</p>
                  ) : (
                    <ul className="list-disc pl-4 space-y-1 text-slate-600">
                      {managerFocus.supportNeeded.map((s, i) => (
                        <li key={i}>
                          <strong>{s.employeeName}:</strong> {s.reason}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-100">
                  <div className="font-semibold text-navy-900 mb-1">Suggested Coaching Actions</div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-600">
                    {managerFocus.coachingActions.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Employee Directory */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-navy-900">Employee Directory</h2>
              <p className="text-xs text-slate-500">
                Click any team member to view history or submit a monthly review
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, ID, role..."
                  className="rounded-xl border border-slate-200 pl-9 pr-3 py-1.5 text-sm focus:border-electric-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <Filter className="h-4 w-4 text-slate-400" />
                <select
                  aria-label="Filter by department"
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm bg-white focus:border-electric-500 focus:outline-none"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d === "All" ? "All Departments" : d}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Filter by review status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm bg-white focus:border-electric-500 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Employee</th>
                  <th className="px-5 py-3.5 font-medium">ID</th>
                  <th className="px-5 py-3.5 font-medium">Department</th>
                  <th className="px-5 py-3.5 font-medium">Latest Score</th>
                  <th className="px-5 py-3.5 font-medium">Last Review</th>
                  <th className="px-5 py-3.5 font-medium">Status ({selectedMonth})</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      Loading Crystal Group directory...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                      No employees match your current filters.
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((emp) => {
                    const initials = emp.full_name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2);
                    const handleGenerateManagerFocus = async () => {
    setFocusLoading(true);
    try {
      const empMap = new Map(employees.map((e) => [e.id, e]));
      const submitted = reviews
        .filter((r) => r.status === "submitted")
        .map((r) => {
          const emp = empMap.get(r.employee_id);
          return {
            employeeName: emp?.full_name ?? "Team Member",
            department: emp?.department ?? "General",
            reviewMonth: r.review_month,
            outputQuality: r.output_quality,
            attendance: r.attendance,
            teamwork: r.teamwork,
            overallScore: Number(r.overall_score),
            comment: r.comment,
          };
        });
      const res = await fetch("/api/ai/manager-focus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviews: submitted }),
      });
      if (res.ok) {
        setManagerFocus((await res.json()) as AIManagerFocusResult);
      }
    } finally {
      setFocusLoading(false);
    }
  };

  return (
                      <tr
                        key={emp.id}
                        onClick={() => router.push(`/manager/employees/${emp.id}`)}
                        className="hover:bg-slate-50/90 cursor-pointer transition-colors"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-white text-xs font-semibold">
                              {initials}
                            </div>
                            <div>
                              <div className="font-medium text-navy-900">{emp.full_name}</div>
                              <div className="text-xs text-slate-500">{emp.designation}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-600">
                          {emp.employee_code}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{emp.department}</td>
                        <td className="px-5 py-3.5">
                          {emp.latest_score !== null ? (
                            <span className="inline-flex items-center rounded-lg bg-electric-50 px-2.5 py-1 text-xs font-semibold text-electric-700">
                              {emp.latest_score.toFixed(2)} / 5
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">No reviews</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-500">
                          {emp.last_review_date ?? "—"}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                              emp.review_status === "Completed"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                emp.review_status === "Completed"
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                            />
                            {emp.review_status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
