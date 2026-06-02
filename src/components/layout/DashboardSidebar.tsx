"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  Shield,
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/contexts/AuthContext";
import { useNotifications } from "@/contexts/NotificationContext";
import { useTheme } from "@/contexts/ThemeContext";
import { Avatar } from "@/components/ui/Avatar";

const navItems = [
  { href: "/dashboard", label: "Feed", icon: LayoutDashboard },
  { href: "/dashboard/network", label: "Network", icon: Users },
  { href: "/dashboard/events", label: "Events", icon: Calendar },
  { href: "/dashboard/chat", label: "Messages", icon: MessageSquare, badgeKey: "messages" as const },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, badgeKey: "notifications" as const },
];

function isNavActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="ml-auto min-w-[1.25rem] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-semibold flex items-center justify-center shadow-sm">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  badgeCount = 0,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  badgeCount?: number;
}) {
  return (
    <Link
      href={href}
      className={clsx(
        "group flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200",
        active
          ? "bg-gradient-to-r from-brand-primary/15 via-brand-primary/10 to-transparent text-brand-primary shadow-sm ring-1 ring-brand-primary/10"
          : "text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-slate-900/70 hover:text-slate-900 dark:hover:text-slate-100"
      )}
    >
      <span
        className={clsx(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200",
          active
            ? "bg-brand-primary text-white shadow-md shadow-brand-primary/25"
            : "bg-slate-100 text-slate-500 group-hover:bg-brand-primary/10 group-hover:text-brand-primary dark:bg-slate-800 dark:text-slate-400"
        )}
      >
        <Icon className="w-4 h-4" />
      </span>
      <span className="truncate">{label}</span>
      <NavBadge count={badgeCount} />
    </Link>
  );
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { branding } = useTheme();
  const { unreadCount, messageUnreadCount } = useNotifications();

  return (
    <aside className="hidden lg:flex flex-col w-[280px] shrink-0 border-r border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-sm h-screen sticky top-0 shadow-[inset_-1px_0_0_rgba(15,23,42,0.04)]">
      <div className="p-6 border-b border-slate-200/80 dark:border-slate-800">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-brand-primary/20 transition-transform group-hover:scale-[1.02]">
            GC
          </div>
          <div className="min-w-0">
            <span className="block font-semibold text-base truncate">{branding.app_name}</span>
            <span className="block text-xs text-slate-500">Community portal</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <p className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Menu
        </p>
        <div className="space-y-1.5">
          {navItems.map(({ href, label, icon, badgeKey }) => {
            const badgeCount =
              badgeKey === "messages"
                ? messageUnreadCount
                : badgeKey === "notifications"
                  ? unreadCount
                  : 0;

            return (
              <NavLink
                key={href}
                href={href}
                label={label}
                icon={icon}
                active={isNavActive(pathname, href)}
                badgeCount={badgeCount}
              />
            );
          })}
          {(user?.role === "admin" || user?.role === "staff") && (
            <NavLink
              href="/dashboard/admin"
              label="Admin"
              icon={Shield}
              active={isNavActive(pathname, "/dashboard/admin")}
            />
          )}
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
        <Link
          href="/dashboard/profile"
          className={clsx(
            "flex items-center gap-3 p-3 rounded-2xl border transition-all duration-200",
            isNavActive(pathname, "/dashboard/profile")
              ? "border-brand-primary/20 bg-brand-primary/5 shadow-sm"
              : "border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 hover:shadow-sm"
          )}
        >
          <Avatar name={user?.full_name || "User"} src={user?.profile_photo_url} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.full_name}</p>
            <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
          </div>
          <Settings className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-2xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/30">
            <LogOut className="w-4 h-4" />
          </span>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
