"use client";

import { Bell, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useNotifications } from "@/contexts/NotificationContext";

export function NotificationToast() {
  const router = useRouter();
  const { latestToast, dismissToast, markAsRead } = useNotifications();

  if (!latestToast) return null;

  const handleOpen = async () => {
    if (latestToast.notification_type === "message" && latestToast.data?.chat_id) {
      await markAsRead(latestToast.id);
      router.push(`/dashboard/chat?chatId=${latestToast.data.chat_id}`);
    } else {
      await markAsRead(latestToast.id);
      router.push("/dashboard/notifications");
    }
    dismissToast();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-in slide-in-from-bottom-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5 text-brand-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">{latestToast.title}</p>
            <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">{latestToast.body}</p>
            <button
              onClick={handleOpen}
              className="text-sm text-brand-primary font-medium mt-2 hover:underline"
            >
              View
            </button>
          </div>
          <button
            onClick={dismissToast}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
