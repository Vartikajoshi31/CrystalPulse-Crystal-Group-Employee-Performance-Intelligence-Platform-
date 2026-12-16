"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/context/AuthContext";
import { fetchEmployeeReviews } from "@/lib/data-service";
import { Review } from "@/types";
import { Calendar, ChevronDown, ChevronUp, Sparkles } from "lucide-react";

export default function EmployeeTimelinePage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchEmployeeReviews(user.id)
      .then((data) => {
        if (!active) return;
        setReviews(data);
        if (data[0]) setExpandedId(data[0].id);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  return (
    <AppShell
      requiredRole="employee"
      title="Performance Timeline"
      subtitle="Chronological history of your monthly reviews (newest first)"
    >
      <div className="max-w-3xl mx-auto">
        {loading ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-400">
            Loading your performance timeline...
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-navy-900">No Reviews Yet</p>
            <p className="text-xs text-slate-500">
              Your monthly performance reviews will appear here once submitted by your manager.
            </p>
          </div>
        ) : (
          <div className="relative pl-6 border-l-2 border-slate-200 space-y-6">
            {reviews.map((rev) => {
              const isOpen = expandedId === rev.id;
              return (
                <div key={rev.id} className="relative">
                  <span className="absolute -left-[31px] top-5 h-3.5 w-3.5 rounded-full bg-electric-600 ring-4 ring-slate-50" />
                  <div className="rounded-2xl bg-white border border-slate-200/80 shadow-card overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : rev.id)}
                      className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Calendar className="h-4 w-4 text-electric-600" />
                        <div>
                          <div className="text-sm font-semibold text-navy-900">
                            {rev.review_month.slice(0, 7)}
                          </div>
                          <div className="text-xs text-slate-500">
                            Output: {rev.output_quality} · Attendance: {rev.attendance} · Teamwork:{" "}
                            {rev.teamwork}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-electric-50 px-2.5 py-1 text-xs font-semibold text-electric-700">
                          {Number(rev.overall_score).toFixed(2)} / 5
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-2 border-t border-slate-100 space-y-4">
                        <p className="text-sm text-slate-700 leading-relaxed">{rev.comment}</p>

                        {(rev.ai_strengths?.length ||
                          rev.ai_improvements?.length ||
                          rev.ai_goals?.length) ? (
                          <div className="rounded-xl bg-slate-50 p-4 space-y-3 text-xs">
                            <div className="flex items-center gap-1.5 font-semibold text-electric-700">
                              <Sparkles className="h-3.5 w-3.5" />
                              AI-Assisted Insights &amp; Goals
                            </div>
                            <div className="grid sm:grid-cols-3 gap-3">
                              {rev.ai_strengths && rev.ai_strengths.length > 0 && (
                                <div>
                                  <div className="font-semibold text-navy-900 mb-1">Strengths</div>
                                  <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                                    {rev.ai_strengths.map((s, i) => (
                                      <li key={i}>{s}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {rev.ai_improvements && rev.ai_improvements.length > 0 && (
                                <div>
                                  <div className="font-semibold text-navy-900 mb-1">
                                    Improvement Areas
                                  </div>
                                  <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                                    {rev.ai_improvements.map((s, i) => (
                                      <li key={i}>{s}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {rev.ai_goals && rev.ai_goals.length > 0 && (
                                <div>
                                  <div className="font-semibold text-navy-900 mb-1">
                                    Next-Month Goals
                                  </div>
                                  <ul className="list-disc pl-4 space-y-0.5 text-slate-600">
                                    {rev.ai_goals.map((s, i) => (
                                      <li key={i}>{s}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
