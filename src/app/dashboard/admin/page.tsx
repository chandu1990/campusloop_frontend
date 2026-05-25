"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { LayoutDashboard, Users, Flag, Building2, Palette } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminOverviewPanel, type AdminDashboardCharts } from "@/components/admin/AdminOverviewPanel";
import { AdminUsersPanel } from "@/components/admin/AdminUsersPanel";
import { AdminReportsPanel } from "@/components/admin/AdminReportsPanel";
import { AdminBrandingPanel } from "@/components/admin/AdminBrandingPanel";
import { AdminBranchesPanel } from "@/components/admin/AdminBranchesPanel";
import type { AdminTab } from "@/components/admin/adminTypes";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import type { Event, User } from "@/lib/types";

const EMPTY_CHARTS: AdminDashboardCharts = {
  users_by_role: {},
  signups_by_month: [],
  posts_by_month: [],
  report_status: {},
};

export default function AdminPage() {
  const { token, user } = useAuth();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<Record<string, number>>({});
  const [charts, setCharts] = useState<AdminDashboardCharts>(EMPTY_CHARTS);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);

  const isAdmin = user?.role === "admin";
  const canAccess = isAdmin || user?.role === "staff";

  useEffect(() => {
    if (!token || !canAccess) return;
    api.getAdminDashboard(token).then(({ stats, charts, recent_users, upcoming_events }) => {
      setStats(stats);
      setCharts(charts || EMPTY_CHARTS);
      setRecentUsers(recent_users || []);
      setUpcomingEvents(upcoming_events || []);
    });
  }, [token, canAccess]);

  if (!canAccess) {
    return (
      <DashboardLayout>
        <p className="text-center text-slate-500 py-12">Access denied</p>
      </DashboardLayout>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard; adminOnly?: boolean }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "reports", label: "Reports", icon: Flag },
    { id: "branches", label: "Branches", icon: Building2 },
    { id: "branding", label: "Branding", icon: Palette, adminOnly: true },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-slate-500">Manage users, moderation, branches, and institution settings.</p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 p-1.5 rounded-2xl bg-slate-100/80 dark:bg-slate-800/50 w-fit">
          {tabs
            .filter((item) => !item.adminOnly || isAdmin)
            .map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={clsx(
                  "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all",
                  tab === id
                    ? "bg-white dark:bg-slate-900 text-brand-primary shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
        </div>

        {tab === "overview" && (
          <AdminOverviewPanel
            stats={stats}
            charts={charts}
            recentUsers={recentUsers}
            upcomingEvents={upcomingEvents}
            isAdmin={isAdmin}
            onNavigate={setTab}
          />
        )}

        {tab === "users" && token && user && (
          <AdminUsersPanel token={token} currentUser={user} title="User Management" />
        )}

        {tab === "reports" && token && <AdminReportsPanel token={token} />}

        {tab === "branches" && token && <AdminBranchesPanel token={token} />}

        {tab === "branding" && isAdmin && token && <AdminBrandingPanel token={token} />}
      </div>
    </DashboardLayout>
  );
}
