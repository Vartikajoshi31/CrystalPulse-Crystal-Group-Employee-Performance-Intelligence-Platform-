"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { CrystalLogo } from "./CrystalLogo";
import { AppNotification, UserRole } from "@/types";
import { fetchNotifications, markNotificationRead } from "@/lib/data-service";
import {
  Bell,
  ClipboardCheck,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Scale,
  X,
} from "lucide-react";

interface AppShellProps {
  requiredRole: UserRole;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function AppShell({ requiredRole, title, subtitle, children }: AppShellProps) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (!user) return;
    fetchNotifications(user.id).then(setNotifications).catch(() => {});
  }, [user]);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== requiredRole) {
      router.replace(user.role === "manager" ? "/manager" : "/employee");
    }
  }, [user, isLoading, requiredRole, router]);

  if (isLoading || !user || user.role !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-electric-500 border-t-transparent" />
          <p className="text-sm text-slate-500">Verifying workspace access...</p>
        </div>
      </div>
    );
  }

  const navItems =
    requiredRole === "manager"
      ? [
          { href: "/manager", label: "Team Overview", icon: LayoutDashboard },
          { href: "/manager/review", label: "Monthly Review", icon: ClipboardCheck },
          { href: "/manager/calibration", label: "Team Calibration", icon: Scale },
        ]
      : [
          { href: "/employee", label: "My Performance", icon: LayoutDashboard },
          { href: "/employee/timeline", label: "Review Timeline", icon: History },
        ];

  const initials = user.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-navy-950 text-white border-r border-navy-800">
        <div className="flex h-16 items-center px-6 border-b border-navy-800/80">
          <CrystalLogo variant="light" />
        </div>

        <div className="flex-1 flex flex-col justify-between px-4 py-6">
          <nav className="space-y-1.5">
            <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {requiredRole === "manager" ? "Management" : "Personal"}
            </div>
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-electric-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-navy-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-navy-800/80 pt-4">
            <div className="flex items-center gap-3 px-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-electric-600/20 text-electric-400 text-xs font-semibold ring-1 ring-electric-500/30">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{user.full_name}</p>
                <p className="truncate text-xs text-slate-400">{user.designation}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm text-slate-300 hover:bg-navy-800 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-navy-950 text-white flex flex-col justify-between p-4">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-navy-800">
                <CrystalLogo variant="light" />
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 space-y-1.5">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                        active
                          ? "bg-electric-600 text-white"
                          : "text-slate-300 hover:bg-navy-800"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-slate-300 hover:bg-navy-800"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-navy-900 truncate">{title}</h1>
              {subtitle && (
                <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="Notifications"
              className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-navy-900 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {notifications.some((n) => !n.is_read) && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-electric-500" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 rounded-2xl bg-white border border-slate-200 shadow-elevated p-4 z-40">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Notifications ({notifications.filter((n) => !n.is_read).length} unread)
                  </span>
                  <button
                    onClick={() => setNotifOpen(false)}
                    className="text-xs text-electric-600 hover:underline"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-3 space-y-2 max-h-64 overflow-y-auto text-xs text-slate-600">
                  {notifications.length === 0 ? (
                    <p className="text-slate-400 py-3 text-center">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifications((prev) =>
                            prev.map((item) =>
                              item.id === n.id ? { ...item, is_read: true } : item
                            )
                          );
                        }}
                        className={`w-full text-left rounded-xl p-2.5 transition-colors ${
                          n.is_read ? "bg-slate-50/60" : "bg-electric-50/60 border border-electric-100"
                        }`}
                      >
                        <p className="font-medium text-navy-900">{n.title}</p>
                        <p className="text-slate-500 mt-0.5">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}

            <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-navy-900">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {requiredRole === "manager" ? "Manager" : "Employee"}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
