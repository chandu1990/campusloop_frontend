"use client";

import Link from "next/link";
import clsx from "clsx";
import {
  Users,
  FileText,
  Calendar,
  AlertTriangle,
  Building2,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  Shield,
  UserPlus,
  MapPin,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import type { AdminTab } from "@/components/admin/adminTypes";
import type { Event, User } from "@/lib/types";

export interface AdminDashboardCharts {
  users_by_role: Record<string, number>;
  signups_by_month: Array<{ label: string; count: number }>;
  posts_by_month: Array<{ label: string; count: number }>;
  report_status: Record<string, number>;
}

interface AdminOverviewPanelProps {
  stats: Record<string, number>;
  charts: AdminDashboardCharts;
  recentUsers: User[];
  upcomingEvents: Event[];
  isAdmin: boolean;
  onNavigate: (tab: AdminTab) => void;
}

const ROLE_META: Record<string, { label: string; color: string; bg: string }> = {
  student: { label: "Students", color: "#2563eb", bg: "bg-blue-500" },
  alumni: { label: "Alumni", color: "#7c3aed", bg: "bg-violet-500" },
  faculty: { label: "Faculty", color: "#059669", bg: "bg-emerald-500" },
  staff: { label: "Staff", color: "#d97706", bg: "bg-amber-500" },
  admin: { label: "Admins", color: "#e11d48", bg: "bg-rose-500" },
};

const STAT_CARDS = [
  {
    key: "users_count",
    label: "Total Users",
    icon: Users,
    gradient: "from-blue-500 to-indigo-600",
    glow: "shadow-blue-500/20",
  },
  {
    key: "faculty_count",
    label: "Faculty",
    icon: GraduationCap,
    gradient: "from-emerald-500 to-teal-600",
    glow: "shadow-emerald-500/20",
  },
  {
    key: "posts_count",
    label: "Posts",
    icon: FileText,
    gradient: "from-violet-500 to-purple-600",
    glow: "shadow-violet-500/20",
  },
  {
    key: "events_count",
    label: "Events",
    icon: Calendar,
    gradient: "from-orange-500 to-amber-600",
    glow: "shadow-orange-500/20",
  },
  {
    key: "pending_reports",
    label: "Pending Reports",
    icon: AlertTriangle,
    gradient: "from-rose-500 to-pink-600",
    glow: "shadow-rose-500/20",
  },
  {
    key: "branches_count",
    label: "Branches",
    icon: Building2,
    gradient: "from-cyan-500 to-sky-600",
    glow: "shadow-cyan-500/20",
  },
] as const;

function DonutChart({ data, total }: { data: Array<{ label: string; value: number; color: string }>; total: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  if (total === 0) {
    return (
      <svg viewBox="0 0 140 140" className="w-36 h-36 mx-auto">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="currentColor" strokeWidth="16" className="text-slate-100 dark:text-slate-800" />
        <text x="70" y="74" textAnchor="middle" className="fill-slate-400 text-sm font-medium">
          No data
        </text>
      </svg>
    );
  }

  return (
    <div className="relative">
      <svg viewBox="0 0 140 140" className="w-36 h-36 mx-auto -rotate-90">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="currentColor" strokeWidth="16" className="text-slate-100 dark:text-slate-800" />
        {data.map((segment) => {
          if (segment.value === 0) return null;
          const dash = (segment.value / total) * circumference;
          const circle = (
            <circle
              key={segment.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="16"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              className="transition-all duration-700"
            />
          );
          offset += dash;
          return circle;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{total}</span>
        <span className="text-xs text-slate-500">users</span>
      </div>
    </div>
  );
}

function BarChart({
  signups,
  posts,
}: {
  signups: Array<{ label: string; count: number }>;
  posts: Array<{ label: string; count: number }>;
}) {
  const maxValue = Math.max(1, ...signups.map((item) => item.count), ...posts.map((item) => item.count));

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-2 h-40">
        {signups.map((item, index) => {
          const signupHeight = (item.count / maxValue) * 100;
          const postHeight = ((posts[index]?.count ?? 0) / maxValue) * 100;
          return (
            <div key={item.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <div className="w-full flex items-end justify-center gap-1 h-32">
                <div
                  className="w-2.5 rounded-t-md bg-gradient-to-t from-blue-600 to-blue-400 transition-all duration-700"
                  style={{ height: `${Math.max(signupHeight, item.count > 0 ? 8 : 0)}%` }}
                  title={`${item.count} sign-ups`}
                />
                <div
                  className="w-2.5 rounded-t-md bg-gradient-to-t from-violet-600 to-violet-400 transition-all duration-700"
                  style={{ height: `${Math.max(postHeight, (posts[index]?.count ?? 0) > 0 ? 8 : 0)}%` }}
                  title={`${posts[index]?.count ?? 0} posts`}
                />
              </div>
              <span className="text-xs text-slate-500 font-medium">{item.label}</span>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-blue-600 to-blue-400" />
          <span className="text-slate-500">New sign-ups</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-violet-600 to-violet-400" />
          <span className="text-slate-500">Posts created</span>
        </div>
      </div>
    </div>
  );
}

function formatEventDate(iso: string) {
  const date = new Date(iso);
  return {
    day: date.getDate(),
    month: date.toLocaleString("en-US", { month: "short" }).toUpperCase(),
    time: date.toLocaleString("en-US", { hour: "numeric", minute: "2-digit" }),
  };
}

function roleBadgeClass(role: string) {
  return ROLE_META[role]?.bg ?? "bg-slate-500";
}

export function AdminOverviewPanel({
  stats,
  charts,
  recentUsers,
  upcomingEvents,
  isAdmin,
  onNavigate,
}: AdminOverviewPanelProps) {
  const roleData = Object.entries(charts.users_by_role || {})
    .map(([role, value]) => ({
      label: ROLE_META[role]?.label ?? role,
      value,
      color: ROLE_META[role]?.color ?? "#64748b",
    }))
    .filter((item) => item.value > 0);

  const totalUsers = stats.users_count ?? 0;
  const pendingReports = stats.pending_reports ?? 0;

  const quickActions = [
    {
      title: "Manage Users",
      description: "Add faculty, edit roles, bulk import",
      icon: UserPlus,
      tab: "users" as AdminTab,
      gradient: "from-blue-600/10 via-blue-500/5 to-transparent border-blue-200/60 dark:border-blue-900/40",
      iconBg: "bg-blue-500",
    },
    {
      title: "Review Reports",
      description: pendingReports > 0 ? `${pendingReports} pending moderation items` : "All clear for now",
      icon: Shield,
      tab: "reports" as AdminTab,
      gradient: "from-rose-600/10 via-rose-500/5 to-transparent border-rose-200/60 dark:border-rose-900/40",
      iconBg: "bg-rose-500",
    },
    {
      title: "Branches",
      description: "Campuses and departments",
      icon: Building2,
      tab: "branches" as AdminTab,
      gradient: "from-cyan-600/10 via-cyan-500/5 to-transparent border-cyan-200/60 dark:border-cyan-900/40",
      iconBg: "bg-cyan-500",
    },
    ...(isAdmin
      ? [
          {
            title: "Branding",
            description: "Colors, logo, and homepage",
            icon: Sparkles,
            tab: "branding" as AdminTab,
            gradient: "from-violet-600/10 via-violet-500/5 to-transparent border-violet-200/60 dark:border-violet-900/40",
            iconBg: "bg-violet-500",
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-primary via-brand-primary/90 to-brand-secondary/80 p-6 sm:p-8 text-white shadow-xl shadow-brand-primary/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-secondary/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-sm mb-3">
              <Sparkles className="w-4 h-4" />
              Platform overview
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">Your institution at a glance</h2>
            <p className="text-white/80 max-w-xl">
              {totalUsers} active members · {stats.posts_count ?? 0} posts · {stats.events_count ?? 0} events across{" "}
              {stats.branches_count ?? 0} branches
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate("users")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-primary font-medium hover:bg-white/90 transition-colors"
            >
              Add users
              <ArrowUpRight className="w-4 h-4" />
            </button>
            {pendingReports > 0 && (
              <button
                type="button"
                onClick={() => onNavigate("reports")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/90 font-medium hover:bg-rose-500 transition-colors"
              >
                {pendingReports} reports
                <AlertTriangle className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, gradient, glow }) => (
          <Card
            key={key}
            className={clsx("relative overflow-hidden p-5 border-0 shadow-lg", glow)}
          >
            <div className={clsx("absolute inset-0 opacity-[0.08] bg-gradient-to-br", gradient)} />
            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
                <p className="text-3xl font-bold tracking-tight">{stats[key] ?? "—"}</p>
              </div>
              <div className={clsx("w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg bg-gradient-to-br", gradient)}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-2 p-6">
          <h3 className="font-semibold mb-1">Users by role</h3>
          <p className="text-sm text-slate-500 mb-6">Active member distribution</p>
          <DonutChart data={roleData} total={totalUsers} />
          <div className="mt-6 space-y-2">
            {Object.entries(charts.users_by_role || {}).map(([role, count]) => (
              <div key={role} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className={clsx("w-2.5 h-2.5 rounded-full", roleBadgeClass(role))} />
                  <span className="capitalize">{ROLE_META[role]?.label ?? role}</span>
                </div>
                <span className="font-semibold tabular-nums">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-3 p-6">
          <h3 className="font-semibold mb-1">Platform activity</h3>
          <p className="text-sm text-slate-500 mb-6">Sign-ups and posts over the last 6 months</p>
          <BarChart signups={charts.signups_by_month || []} posts={charts.posts_by_month || []} />
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold">Recent sign-ups</h3>
              <p className="text-sm text-slate-500">Members who verified email or completed account setup</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("users")}
              className="text-sm text-brand-primary hover:underline"
            >
              View all
            </button>
          </div>
          {recentUsers.length === 0 ? (
            <p className="text-sm text-slate-500">No completed sign-ups yet.</p>
          ) : (
            <div className="space-y-3">
              {recentUsers.map((recentUser) => (
                <div
                  key={recentUser.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Avatar name={recentUser.full_name} src={recentUser.profile_photo_url} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{recentUser.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{recentUser.email}</p>
                  </div>
                  <span
                    className={clsx(
                      "text-[10px] uppercase tracking-wide font-semibold px-2 py-1 rounded-full text-white shrink-0",
                      roleBadgeClass(recentUser.role)
                    )}
                  >
                    {recentUser.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold">Upcoming events</h3>
              <p className="text-sm text-slate-500">What&apos;s happening next</p>
            </div>
            <Link href="/dashboard/events" className="text-sm text-brand-primary hover:underline">
              View events
            </Link>
          </div>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-slate-500">No upcoming events.</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => {
                const date = formatEventDate(event.starts_at);
                return (
                  <div
                    key={event.id}
                    className="flex gap-4 p-3 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20 border border-orange-100/80 dark:border-orange-900/30"
                  >
                    <div className="w-14 shrink-0 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex flex-col items-center justify-center py-2 shadow-lg shadow-orange-500/20">
                      <span className="text-lg font-bold leading-none">{date.day}</span>
                      <span className="text-[10px] font-semibold tracking-wider">{date.month}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{event.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{date.time}</p>
                      {event.location && (
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {event.location}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <div>
        <h3 className="font-semibold mb-4">Quick actions</h3>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map(({ title, description, icon: Icon, tab, gradient, iconBg }) => (
            <button
              key={title}
              type="button"
              onClick={() => onNavigate(tab)}
              className={clsx(
                "text-left p-5 rounded-2xl border bg-gradient-to-br transition-all duration-200 hover:scale-[1.02] hover:shadow-md",
                gradient
              )}
            >
              <div className={clsx("w-10 h-10 rounded-xl flex items-center justify-center text-white mb-4", iconBg)}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="font-semibold mb-1">{title}</p>
              <p className="text-sm text-slate-500">{description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
