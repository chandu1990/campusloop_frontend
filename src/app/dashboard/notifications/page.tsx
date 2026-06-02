"use client";

import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useNotifications } from "@/contexts/NotificationContext";

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications, markAsRead, markAllAsRead } = useNotifications();

  const handleNotificationClick = async (notification: (typeof notifications)[number]) => {
    await markAsRead(notification.id);

    if (notification.notification_type === "message" && notification.data?.chat_id) {
      router.push(`/dashboard/chat?chatId=${notification.data.chat_id}`);
      return;
    }

    if (notification.notification_type === "event_reminder" && notification.data?.event_id) {
      router.push("/dashboard/events");
    }
  };

  return (
    <DashboardLayout>
      <DashboardPageShell
        title="Notifications"
        subtitle="Stay up to date with messages, events, and community activity."
        actions={
          notifications.length > 0 ? (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          ) : undefined
        }
      >
        {notifications.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">No new notifications</p>
          </Card>
        ) : (
          <div className="space-y-3">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleNotificationClick(n)}
              className="w-full text-left"
            >
              <Card className="p-5 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-brand-primary mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{n.title}</p>
                    <p className="text-sm text-slate-500 mt-1">{n.body}</p>
                    <p className="text-xs text-slate-400 mt-2">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </Card>
            </button>
          ))}
          </div>
        )}
      </DashboardPageShell>
    </DashboardLayout>
  );
}
