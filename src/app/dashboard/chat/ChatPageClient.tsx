"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { ChatList } from "@/components/chat/ChatList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Card } from "@/components/ui/Card";
import { MessageSquare } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { api, ApiError } from "@/lib/api";
import type { Chat } from "@/lib/types";

export default function ChatPageClient() {
  const { token, user } = useAuth();
  const searchParams = useSearchParams();
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [listRefreshKey, setListRefreshKey] = useState(0);

  useEffect(() => {
    const chatId = searchParams.get("chatId");
    if (!token || !chatId) return;
    api
      .getChat(token, parseInt(chatId))
      .then(({ chat }) => setSelectedChat(chat))
      .catch((error) => {
        if (error instanceof ApiError && error.status === 403) {
          setSelectedChat(null);
        }
      });
  }, [token, searchParams]);

  if (!token || !user) return null;

  return (
    <DashboardLayout>
      <DashboardPageShell
        title="Messages"
        subtitle="Chat with people in your network."
        width="wide"
      >
        <Card className="h-[calc(100vh-14rem)] overflow-hidden flex shadow-sm">
          <div className="w-full sm:w-80 lg:w-96 border-r border-slate-200 dark:border-slate-800 flex-shrink-0">
            <ChatList
              token={token}
              currentUserId={user.id}
              selectedChatId={selectedChat?.id ?? null}
              refreshKey={listRefreshKey}
              onSelectChat={setSelectedChat}
            />
          </div>

          <div className="flex-1 hidden sm:flex flex-col">
            {selectedChat ? (
              <ChatWindow
                chat={selectedChat}
                token={token}
                currentUserId={user.id}
                onChatCleared={() => setListRefreshKey((key) => key + 1)}
                onChatDeleted={() => {
                  setSelectedChat(null);
                  setListRefreshKey((key) => key + 1);
                }}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <MessageSquare className="w-16 h-16 text-slate-200 dark:text-slate-700 mb-4" />
                <h2 className="text-xl font-semibold mb-2">Select a conversation</h2>
                <p className="text-slate-500 text-sm max-w-xs">
                  Choose a chat from the sidebar or start a new conversation
                </p>
              </div>
            )}
          </div>
        </Card>
      </DashboardPageShell>
    </DashboardLayout>
  );
}
