"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { getCableConsumer } from "@/lib/actioncable";
import type { Message } from "@/lib/types";

export function useChatChannel(chatId: number | null, token: string | null) {
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  const appendMessage = useCallback((msg: Message) => {
    setLiveMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  useEffect(() => {
    if (!chatId || !token) return;

    const consumer = getCableConsumer(token);

    subscriptionRef.current = consumer.subscribe(
      "ChatChannel",
      { chat_id: chatId },
      (data) => appendMessage(data as Message)
    );

    return () => {
      subscriptionRef.current?.unsubscribe();
      subscriptionRef.current = null;
    };
  }, [chatId, token, appendMessage]);

  const resetMessages = useCallback(() => setLiveMessages([]), []);

  return { liveMessages, resetMessages };
}
