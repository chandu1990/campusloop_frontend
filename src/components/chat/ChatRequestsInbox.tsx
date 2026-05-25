"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";
import type { Chat, ChatRequest } from "@/lib/types";

interface ChatRequestsInboxProps {
  token: string;
  refreshKey?: number;
  onChatOpened: (chat: Chat) => void;
}

export function ChatRequestsInbox({ token, refreshKey = 0, onChatOpened }: ChatRequestsInboxProps) {
  const [requests, setRequests] = useState<ChatRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingOn, setActingOn] = useState<number | null>(null);

  const loadRequests = useCallback(() => {
    api
      .getChatRequests(token, "incoming")
      .then(({ data }) => setRequests(data))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => {
    setLoading(true);
    loadRequests();
  }, [loadRequests, refreshKey]);

  const handleAccept = async (request: ChatRequest) => {
    setActingOn(request.id);
    try {
      const { chat } = await api.acceptChatRequest(token, request.id);
      setRequests((prev) => prev.filter((item) => item.id !== request.id));
      onChatOpened(chat);
    } finally {
      setActingOn(null);
    }
  };

  const handleDecline = async (requestId: number) => {
    setActingOn(requestId);
    try {
      await api.declineChatRequest(token, requestId);
      setRequests((prev) => prev.filter((item) => item.id !== requestId));
    } finally {
      setActingOn(null);
    }
  };

  if (loading || requests.length === 0) return null;

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/80 dark:bg-slate-900/40">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Chat requests ({requests.length})
      </p>
      {requests.map((request) => (
        <div
          key={request.id}
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3"
        >
          <div className="flex items-start gap-3">
            <Avatar
              name={request.requester.full_name}
              src={request.requester.profile_photo_url}
              size="md"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{request.requester.full_name}</p>
              <p className="text-xs text-slate-500">Wants to message you</p>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <Button
              size="sm"
              className="flex-1"
              disabled={actingOn === request.id}
              onClick={() => handleAccept(request)}
            >
              <Check className="w-4 h-4 mr-1" />
              Accept
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              disabled={actingOn === request.id}
              onClick={() => handleDecline(request.id)}
            >
              <X className="w-4 h-4 mr-1" />
              Decline
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
