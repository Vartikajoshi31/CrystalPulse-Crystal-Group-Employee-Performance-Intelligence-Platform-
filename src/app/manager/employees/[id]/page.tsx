"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { fetchEmployeeReviews, fetchEmployees } from "@/lib/data-service";
import { Employee, Review } from "@/types";
import { ArrowLeft, Calendar, ClipboardCheck, Sparkles } from "lucide-react";

export default function ManagerEmployeeDetailPage() {
  const params = useParams<{ id: string }>();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [emps, revs] = await Promise.all([
          fetchEmployees(),
          fetchEmployeeReviews(params.id),
        ]);
        if (!active) return;
        setEmployee(emps.find((e) => e.id === params.id) ?? null);
        setReviews(revs);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <AppShell
      requiredRole="manager"
      title={employee ? employee.full_name : "Employee Profile"}
      subtitle={
        employee
          ? `${employee.employee_code} · ${employee.designation} · ${employee.department}`
          : "Loading employee details..."
      }
    >
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/manager"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-navy-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Directory
          </Link>

          {employee && (
            <Link
              href={`/manager/review?employeeId=${employee.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-electric-600 hover:bg-electric-700 text-white px-4 py-2 text-sm font-medium shadow-sm"
            >
              <ClipboardCheck className="h-4 w-4" />
              Conduct Monthly Review
            </Link>
          )}
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-400">
            Loading review history...
          </div>
        ) : !employee ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
            Employee not found.
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
            <p className="text-sm font-medium text-navy-900">No reviews recorded yet</p>
            <p className="text-xs text-slate-500">
              Start {employee.full_name}&apos;s first monthly evaluation.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-card space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <Calendar className="h-4 w-4 text-electric-600" />
                    {rev.review_month.slice(0, 7)}
                  </div>
                  <span className="rounded-lg bg-electric-50 px-3 py-1 text-xs font-semibold text-electric-700">
                    Overall: {Number(rev.overall_score).toFixed(2)} / 5
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-slate-500">Output Quality</span>
                    <div className="text-base font-semibold text-navy-900 mt-0.5">
                      {rev.output_quality} / 5
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-slate-500">Attendance</span>
                    <div className="text-base font-semibold text-navy-900 mt-0.5">
                      {rev.attendance} / 5
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <span className="text-slate-500">Teamwork</span>
                    <div className="text-base font-semibold text-navy-900 mt-0.5">
                      {rev.teamwork} / 5
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>

                {rev.ai_summary && (
                  <div className="rounded-xl bg-electric-50/50 border border-electric-100 p-3 text-xs text-slate-700 flex items-start gap-2">
                    <Sparkles className="h-4 w-4 text-electric-600 shrink-0 mt-0.5" />
                    <span>{rev.ai_summary}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
