"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { fetchEmployees, fetchReviews } from "@/lib/data-service";
import { Employee, Review } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";
import { Info, Scale } from "lucide-react";

export default function TeamCalibrationPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchEmployees(), fetchReviews(false)])
      .then(([emps, revs]) => {
        setEmployees(emps);
        setReviews(revs);
      })
      .finally(() => setLoading(false));
  }, []);

  const teamAverages = useMemo(() => {
    if (reviews.length === 0) {
      return { quality: 0, attendance: 0, teamwork: 0, overall: 0 };
    }
    const q = reviews.reduce((s, r) => s + r.output_quality, 0) / reviews.length;
    const a = reviews.reduce((s, r) => s + r.attendance, 0) / reviews.length;
    const t = reviews.reduce((s, r) => s + r.teamwork, 0) / reviews.length;
    const o = reviews.reduce((s, r) => s + Number(r.overall_score), 0) / reviews.length;
    return {
      quality: Number(q.toFixed(2)),
      attendance: Number(a.toFixed(2)),
      teamwork: Number(t.toFixed(2)),
      overall: Number(o.toFixed(2)),
    };
  }, [reviews]);

  const departmentStats = useMemo(() => {
    const empMap = new Map(employees.map((e) => [e.id, e]));
    const deptGroups = new Map<string, Review[]>();
    reviews.forEach((r) => {
      const emp = empMap.get(r.employee_id);
      if (!emp) return;
      const arr = deptGroups.get(emp.department) ?? [];
      arr.push(r);
      deptGroups.set(emp.department, arr);
    });

    return Array.from(deptGroups.entries()).map(([department, revs]) => {
      const avg = (fn: (r: Review) => number) =>
        Number((revs.reduce((s, r) => s + fn(r), 0) / revs.length).toFixed(2));
      return {
        department,
        count: revs.length,
        quality: avg((r) => r.output_quality),
        attendance: avg((r) => r.attendance),
        teamwork: avg((r) => r.teamwork),
        overall: avg((r) => Number(r.overall_score)),
      };
    });
  }, [employees, reviews]);

  return (
    <AppShell
      requiredRole="manager"
      title="Team Calibration"
      subtitle="Cross-department dimension comparison to support consistent rating standards"
    >
      <div className="space-y-6">
        <div className="flex items-start gap-3 rounded-2xl border border-electric-200 bg-electric-50/50 p-4 text-xs text-navy-900">
          <Info className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" />
          <p>
            <strong>Informational Calibration Tool:</strong> Use these averages to verify that
            rating standards are applied consistently across Crystal Group departments.
          </p>
        </div>

        {/* Team Dimension Averages */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Output Quality Avg", value: teamAverages.quality },
            { label: "Attendance Avg", value: teamAverages.attendance },
            { label: "Teamwork Avg", value: teamAverages.teamwork },
            { label: "Overall Team Avg", value: teamAverages.overall },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-card"
            >
              <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
                <span>{item.label}</span>
                <Scale className="h-4 w-4 text-electric-600" />
              </div>
              <div className="mt-3 text-3xl font-semibold text-navy-900">
                {loading ? "..." : item.value || "—"}
                {item.value > 0 && <span className="text-base text-slate-400"> / 5</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Department Comparison Chart */}
        <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card">
          <h2 className="text-sm font-semibold text-navy-900">
            Department Dimension Comparison
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Average scores by department across all submitted reviews
          </p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="department" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="quality" name="Output Quality" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="attendance" name="Attendance" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="teamwork" name="Teamwork" fill="#0B1528" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
