"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CrystalLogo } from "@/components/CrystalLogo";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

export default function LoginPage() {
  const { user, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace(user.role === "manager" ? "/manager" : "/employee");
    }
  }, [user, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = login(email, password);
    if (!res.ok || !res.user) {
      setError(res.error ?? "Authentication failed.");
      setSubmitting(false);
      return;
    }

    router.push(res.user.role === "manager" ? "/manager" : "/employee");
  };

  const handleDemoLogin = (role: "manager" | "employee") => {
    setError(null);
    const demoEmail =
      role === "manager" ? "manager@crystalgroup.com" : "employee@crystalgroup.com";
    const demoPass = role === "manager" ? "manager123" : "employee123";
    setEmail(demoEmail);
    setPassword(demoPass);
    const res = login(demoEmail, demoPass);
    if (res.ok && res.user) {
      router.push(res.user.role === "manager" ? "/manager" : "/employee");
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between bg-navy-950 text-white p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #2563EB 0%, transparent 45%), radial-gradient(circle at 80% 80%, #1D4ED8 0%, transparent 40%)",
          }}
        />
        <div className="relative z-10">
          <CrystalLogo variant="light" />
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-navy-800/90 border border-navy-700 px-3.5 py-1.5 text-xs font-medium text-electric-200">
            <Sparkles className="h-3.5 w-3.5 text-electric-400" />
            Crystal Group Internal Performance Intelligence
          </div>
          <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-tight">
            Transparent monthly reviews,{" "}
            <span className="text-electric-400">elevated by evidence.</span>
          </h1>
          <p className="text-slate-300 text-base leading-relaxed">
            CrystalPulse empowers Crystal Group managers to deliver structured,
            constructive monthly evaluations and gives every team member clear
            visibility into their growth trajectory.
          </p>

          <div className="grid sm:grid-cols-2 gap-4 pt-4">
            <div className="rounded-xl bg-navy-900/80 border border-navy-800 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-white mb-1">
                <ShieldCheck className="h-4 w-4 text-electric-400" />
                Role-Scoped Access
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Dedicated workspaces for Managers and Employees with strict data isolation.
              </p>
            </div>
            <div className="rounded-xl bg-navy-900/80 border border-navy-800 p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-white mb-1">
                <CheckCircle2 className="h-4 w-4 text-electric-400" />
                Crystal AI Intelligence
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Evidence-grounded feedback synthesis and personal growth insights.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-navy-800/80 pt-6">
          <span>Crystal Group · Cold Chain &amp; Enterprise Operations</span>
          <span>20-Member Prototype</span>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden">
            <CrystalLogo variant="dark" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-navy-900">
              Sign in to CrystalPulse
            </h2>
            <p className="text-sm text-slate-500">
              Enter your Crystal Group credentials or use a quick demo account below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-wider text-slate-600"
              >
                Work Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@crystalgroup.com"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-medium uppercase tracking-wider text-slate-600"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-medium py-2.5 px-4 text-sm transition-colors shadow-sm disabled:opacity-60"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Access */}
          <div className="space-y-3 pt-2">
            <div className="relative flex items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-3 text-xs font-medium uppercase tracking-wider text-slate-400">
                Quick Demo Access
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin("manager")}
                className="flex flex-col items-start gap-1 rounded-xl border border-slate-200 bg-white p-3.5 text-left hover:border-electric-500 hover:bg-electric-50/40 transition-all shadow-card"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <Building2 className="h-4 w-4 text-electric-600" />
                  Manager Demo
                </div>
                <span className="text-[11px] text-slate-500">
                  manager@crystalgroup.com
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  pass: manager123
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin("employee")}
                className="flex flex-col items-start gap-1 rounded-xl border border-slate-200 bg-white p-3.5 text-left hover:border-electric-500 hover:bg-electric-50/40 transition-all shadow-card"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <UserCheck className="h-4 w-4 text-electric-600" />
                  Employee Demo
                </div>
                <span className="text-[11px] text-slate-500">
                  employee@crystalgroup.com
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  pass: employee123
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
