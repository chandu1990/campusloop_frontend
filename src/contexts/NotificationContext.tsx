"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getCableConsumer } from "@/lib/actioncable";
import { api } from "@/lib/api";
import { playNotificationSound, unlockNotificationSound } from "@/lib/notificationSound";
import type { Notification } from "@/lib/types";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  messageUnreadCount: number;
  latestToast: Notification | null;
  dismissToast: () => void;
  setActiveChatId: (chatId: number | null) => void;
  refreshNotifications: () => Promise<void>;
  markAsRead: (notificationId: number) => Promise<void>;
  markChatNotificationsRead: (chatId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [latestToast, setLatestToast] = useState<Notification | null>(null);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeChatIdRef = useRef<number | null>(null);

  const setActiveChatId = useCallback((chatId: number | null) => {
    activeChatIdRef.current = chatId;
  }, []);

  const refreshNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const { data } = await api.getNotifications(token);
      setNotifications(data);
    } catch {
      // API may be down or session expired — don't crash the dashboard
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      return;
    }

    void refreshNotifications();
  }, [token, refreshNotifications]);

  useEffect(() => {
    const unlock = () => unlockNotificationSound();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    if (!token) return;

    const consumer = getCableConsumer(token);

    subscriptionRef.current = consumer.subscribe(
      "NotificationChannel",
      {},
      (data) => {
          const notification = data as Notification;
          const isActiveChatMessage =
            notification.notification_type === "message" &&
            notification.data?.chat_id === activeChatIdRef.current;

          if (isActiveChatMessage) {
            void api.markNotificationRead(token, notification.id);
            const isMediaNotification =
              notification.body === "Sent a photo" ||
              notification.body === "Sent a video" ||
              notification.body === "Sent a GIF" ||
              notification.body === "Sent an attachment";
            if (isMediaNotification) {
              setLatestToast(notification);
              if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
              toastTimerRef.current = setTimeout(() => setLatestToast(null), 4000);
            }
            playNotificationSound();
            return;
          }

          setNotifications((prev) => {
            if (prev.some((n) => n.id === notification.id)) return prev;
            return [notification, ...prev];
          });
          setLatestToast(notification);
          playNotificationSound();
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setLatestToast(null), 5000);
        }
    );

    return () => {
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  }, [token]);

  const markAsRead = useCallback(
    async (notificationId: number) => {
      if (!token) return;
      await api.markNotificationRead(token, notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    },
    [token]
  );

  const markChatNotificationsRead = useCallback(
    async (chatId: number) => {
      if (!token) return;
      setNotifications((prev) => {
        const chatNotifications = prev.filter(
          (n) => n.notification_type === "message" && n.data?.chat_id === chatId
        );
        void Promise.all(chatNotifications.map((n) => api.markNotificationRead(token, n.id)));
        return prev.filter((n) => !(n.notification_type === "message" && n.data?.chat_id === chatId));
      });
    },
    [token]
  );

  const markAllAsRead = useCallback(async () => {
    if (!token) return;
    await api.markAllNotificationsRead(token);
    setNotifications([]);
  }, [token]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setLatestToast(null);
  }, []);

  const unreadCount = notifications.length;
  const messageUnreadCount = useMemo(
    () => notifications.filter((n) => n.notification_type === "message").length,
    [notifications]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        messageUnreadCount,
        latestToast,
        dismissToast,
        setActiveChatId,
        refreshNotifications,
        markAsRead,
        markChatNotificationsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
}
