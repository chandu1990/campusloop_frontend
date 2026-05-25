"use client";

import { useState, useEffect } from "react";
import { Search, Plus, MessageSquare } from "lucide-react";
import clsx from "clsx";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useNotifications } from "@/contexts/NotificationContext";
import { ChatRequestsInbox } from "@/components/chat/ChatRequestsInbox";
import { api } from "@/lib/api";
import { getStartChatFeedback } from "@/lib/messaging";
import type { Chat, User } from "@/lib/types";

interface ChatListProps {
  token: string;
  currentUserId: number;
  selectedChatId: number | null;
  refreshKey?: number;
  onSelectChat: (chat: Chat) => void;
}

export function ChatList({ token, currentUserId, selectedChatId, refreshKey = 0, onSelectChat }: ChatListProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewChat, setShowNewChat] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const { notifications, messageUnreadCount } = useNotifications();

  const chatRequestRefreshKey =
    notifications.filter((notification) => notification.notification_type === "chat_request").length +
    refreshKey;

  const loadChats = () => {
    api.getChats(token).then(({ data }) => {
      setChats(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadChats();
  }, [token, refreshKey]);

  useEffect(() => {
    if (messageUnreadCount > 0) loadChats();
  }, [messageUnreadCount, notifications.length]);

  const openNewChat = () => {
    setShowNewChat(true);
    api.getUsers(token).then(({ data }) => setUsers(data.filter((u) => u.id !== currentUserId)));
  };

  const startDirectChat = async (userId: number) => {
    try {
      const result = await api.createDirectChat(token, userId);
      const outcome = getStartChatFeedback(result);

      if (outcome.chat) {
        setShowNewChat(false);
        setFeedback(null);
        loadChats();
        onSelectChat(outcome.chat);
        return;
      }

      setFeedback(outcome.message);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to start chat");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h2 className="font-semibold text-lg">Messages</h2>
        <button
          onClick={openNewChat}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {!showNewChat && (
        <ChatRequestsInbox
          token={token}
          refreshKey={chatRequestRefreshKey}
          onChatOpened={(chat) => {
            loadChats();
            onSelectChat(chat);
          }}
        />
      )}

      {feedback && !showNewChat && (
        <div className="px-4 py-2 text-sm text-brand-primary bg-brand-primary/5 border-b border-brand-primary/10">
          {feedback}
        </div>
      )}

      {showNewChat ? (
        <div className="p-4 flex-1 overflow-y-auto">
          <div className="flex items-center gap-2 mb-4">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people..."
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
          </div>
          <button onClick={() => setShowNewChat(false)} className="text-sm text-brand-primary mb-3">
            ← Back to chats
          </button>
          {filteredUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => startDirectChat(user.id)}
              className="flex items-center gap-3 w-full p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Avatar name={user.full_name} src={user.profile_photo_url} size="md" />
              <div className="text-left">
                <p className="font-medium text-sm">{user.full_name}</p>
                <p className="text-xs text-slate-500 capitalize">{user.role}</p>
              </div>
            </button>
          ))}
        </div>
      ) : loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : chats.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <MessageSquare className="w-10 h-10 text-slate-300 mb-3" />
          <p className="text-sm text-slate-500 mb-4">No conversations yet</p>
          <Button size="sm" onClick={openNewChat}>Start a chat</Button>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {chats.map((chat) => {
            const hasUnread = notifications.some(
              (n) => n.notification_type === "message" && n.data?.chat_id === chat.id
            );

            return (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={clsx(
                "flex items-center gap-3 w-full p-4 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors border-b border-slate-100 dark:border-slate-800",
                selectedChatId === chat.id && "bg-brand-primary/5"
              )}
            >
              <Avatar
                name={chat.name}
                src={chat.participants.find((p) => p.id !== currentUserId)?.profile_photo_url}
                size="md"
              />
              <div className="flex-1 min-w-0 text-left">
                <div className="flex items-center gap-2">
                  <p className={clsx("font-medium text-sm truncate", hasUnread && "text-brand-primary")}>
                    {chat.name}
                  </p>
                  {hasUnread && <span className="w-2 h-2 rounded-full bg-brand-primary flex-shrink-0" />}
                </div>
                {chat.last_message && (
                  <p className={clsx("text-xs truncate", hasUnread ? "text-slate-700 dark:text-slate-300 font-medium" : "text-slate-500")}>
                    {chat.last_message.content ||
                      (chat.last_message.gif_url
                        ? "Sent a GIF"
                        : chat.last_message.attachment_url
                          ? "Sent an attachment"
                          : "Sent a message")}
                  </p>
                )}
              </div>
            </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
