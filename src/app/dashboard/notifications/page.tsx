"use client";

import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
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
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Notifications</h1>
          {notifications.length > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500">No new notifications</p>
          </Card>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleNotificationClick(n)}
              className="w-full text-left"
            >
              <Card className="p-4 mb-3 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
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
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
