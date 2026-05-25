"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Paperclip, Image as ImageIcon, Loader2, Smile, X } from "lucide-react";
import { MessageBubble } from "./MessageBubble";
import { ChatOptionsMenu } from "./ChatOptionsMenu";
import { Avatar } from "@/components/ui/Avatar";
import { EmojiPicker } from "@/components/ui/EmojiPicker";
import { GifPicker } from "@/components/ui/GifPicker";
import { useChatChannel } from "@/hooks/useChatChannel";
import { useNotifications } from "@/contexts/NotificationContext";
import { api, ApiError } from "@/lib/api";
import { mergeMessages } from "@/lib/messages";
import { messageTypeForFile } from "@/lib/messageTypeForFile";
import { playNotificationSound } from "@/lib/notificationSound";
import type { Chat, Message, UploadResult } from "@/lib/types";

interface ChatWindowProps {
  chat: Chat;
  token: string;
  currentUserId: number;
  onChatCleared?: () => void;
  onChatDeleted?: () => void;
}

export function ChatWindow({ chat, token, currentUserId, onChatCleared, onChatDeleted }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadedAttachment, setUploadedAttachment] = useState<UploadResult | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [messagingAllowed, setMessagingAllowed] = useState(chat.messaging_allowed !== false);
  const [messagingNotice, setMessagingNotice] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [localPreviews, setLocalPreviews] = useState<Record<number, string>>({});
  const localPreviewsRef = useRef<Record<number, string>>({});
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadRequestRef = useRef(0);
  const { liveMessages, resetMessages } = useChatChannel(messagingAllowed ? chat.id : null, token);
  const { markChatNotificationsRead, setActiveChatId } = useNotifications();

  useEffect(() => {
    setActiveChatId(chat.id);
    return () => setActiveChatId(null);
  }, [chat.id, setActiveChatId]);

  useEffect(() => {
    resetMessages();
    setMessages([]);
    Object.values(localPreviewsRef.current).forEach((url) => URL.revokeObjectURL(url));
    localPreviewsRef.current = {};
    setLocalPreviews({});
    setMessagingAllowed(chat.messaging_allowed !== false);
    setMessagingNotice(null);
    api
      .getChatMessages(token, chat.id)
      .then(({ data }) => {
        setMessages(data);
        setMessagingAllowed(true);
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 403) {
          setMessagingAllowed(false);
          setMessagingNotice(error.message);
        }
      });
    markChatNotificationsRead(chat.id);
  }, [chat.id, chat.messaging_allowed, token, resetMessages, markChatNotificationsRead]);

  useEffect(() => {
    localPreviewsRef.current = localPreviews;
  }, [localPreviews]);

  const handleAttachmentLoaded = useCallback((messageId: number) => {
    setLocalPreviews((prev) => {
      const previewUrl = prev[messageId];
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (!previewUrl) return prev;
      const next = { ...prev };
      delete next[messageId];
      return next;
    });
  }, []);

  useEffect(() => {
    setMessages((prev) => mergeMessages(prev, liveMessages));
  }, [liveMessages]);

  useEffect(() => {
    const latest = liveMessages[liveMessages.length - 1];
    if (!latest || latest.user.id === currentUserId) return;
    if (latest.attachment_url || latest.gif_url) {
      playNotificationSound();
    }
  }, [liveMessages, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const resetAttachmentState = () => {
    setAttachment(null);
    setUploadedAttachment(null);
    setUploadProgress(null);
    setUploadingAttachment(false);
    setGifUrl(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const startAttachmentUpload = (file: File) => {
    const requestId = uploadRequestRef.current + 1;
    uploadRequestRef.current = requestId;
    setAttachment(file);
    setUploadedAttachment(null);
    setUploadingAttachment(true);
    setUploadProgress(`Uploading ${file.name}...`);

    api
      .uploadFile(token, file)
      .then((result) => {
        if (uploadRequestRef.current !== requestId) return;
        setUploadedAttachment(result);
        setUploadProgress("Attachment ready to send");
      })
      .catch(() => {
        if (uploadRequestRef.current !== requestId) return;
        setUploadProgress("Upload failed. Remove and try again.");
      })
      .finally(() => {
        if (uploadRequestRef.current !== requestId) return;
        setUploadingAttachment(false);
      });
  };

  const handleSend = async () => {
    if ((!input.trim() && !attachment && !gifUrl) || sending || uploadingAttachment || !messagingAllowed) return;
    setSending(true);
    try {
      let message: Message;

      if (attachment) {
        const previewUrl = URL.createObjectURL(attachment);
        const uploaded =
          uploadedAttachment || (await api.uploadFile(token, attachment));
        const { message: created } = await api.sendMessage(
          token,
          chat.id,
          input.trim(),
          uploaded.signed_id,
          messageTypeForFile(attachment)
        );
        message = created;
        setLocalPreviews((prev) => ({ ...prev, [message.id]: previewUrl }));
      } else if (gifUrl) {
        const { message: created } = await api.sendMessage(
          token,
          chat.id,
          input.trim(),
          undefined,
          "text",
          gifUrl
        );
        message = created;
      } else {
        const { message: created } = await api.sendMessage(token, chat.id, input.trim());
        message = created;
      }

      setMessages((prev) => mergeMessages(prev, [message]));
      setInput("");
      resetAttachmentState();
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        setMessagingAllowed(false);
        setMessagingNotice(error.message);
      }
    } finally {
      setSending(false);
    }
  };

  const otherParticipant = chat.participants.find((p) => p.id !== currentUserId);

  const handleClearChat = async () => {
    const otherName = otherParticipant?.full_name || "the other person";
    if (
      !window.confirm(
        `Clear all messages in this chat? This removes the conversation history for you and ${otherName}.`
      )
    ) {
      return;
    }
    await api.clearChat(token, chat.id);
    setMessages([]);
    markChatNotificationsRead(chat.id);
    onChatCleared?.();
  };

  const handleDeleteChat = async () => {
    if (!window.confirm("Delete this conversation from your inbox?")) return;
    await api.deleteChat(token, chat.id);
    markChatNotificationsRead(chat.id);
    onChatDeleted?.();
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <Avatar
          name={chat.name}
          src={otherParticipant?.profile_photo_url}
          size="md"
          online={otherParticipant?.online_status === "online"}
        />
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold truncate">{chat.name}</h2>
          <p className="text-xs text-slate-500">
            {chat.chat_type === "group"
              ? `${chat.participants.length} members`
              : otherParticipant?.online_status === "online"
                ? "Online"
                : "Offline"}
          </p>
        </div>
        <ChatOptionsMenu onClear={handleClearChat} onDelete={handleDeleteChat} />
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isOwn={msg.user.id === currentUserId}
            attachmentPreviewUrl={localPreviews[msg.id]}
            onAttachmentLoaded={handleAttachmentLoaded}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      {!messagingAllowed && (
        <div className="px-4 py-3 border-t border-amber-200 bg-amber-50 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100">
          {messagingNotice || "Chat request must be accepted before messaging."}
        </div>
      )}

      {gifUrl && messagingAllowed && (
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          <div className="relative">
            <img src={gifUrl} alt="Selected GIF" className="h-16 rounded-lg border border-slate-200 dark:border-slate-700" />
            <button
              type="button"
              onClick={() => setGifUrl(null)}
              className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-900 text-white hover:bg-slate-700"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="text-sm text-slate-500">GIF ready to send</p>
        </div>
      )}

      {attachment && (
        <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
          {attachment.type.startsWith("video/") ? (
            <video
              src={URL.createObjectURL(attachment)}
              className="w-12 h-12 rounded-lg object-cover bg-black"
              muted
            />
          ) : attachment.type.startsWith("image/") ? (
            <img
              src={URL.createObjectURL(attachment)}
              alt=""
              className="w-12 h-12 rounded-lg object-cover"
            />
          ) : (
            <ImageIcon className="w-4 h-4 text-brand-primary" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm text-slate-600 truncate">{attachment.name}</p>
            {uploadProgress && (
              <p className="text-xs text-slate-500 flex items-center gap-1">
                {uploadingAttachment && <Loader2 className="w-3 h-3 animate-spin" />}
                {uploadProgress}
              </p>
            )}
          </div>
          <button
            onClick={() => {
              uploadRequestRef.current += 1;
              resetAttachmentState();
            }}
            className="text-xs text-red-500"
          >
            Remove
          </button>
        </div>
      )}

      <div className={`p-4 border-t border-slate-200 dark:border-slate-800 ${!messagingAllowed ? "opacity-50 pointer-events-none" : ""}`}>
        <div className="flex items-end gap-2">
          <div className="relative flex flex-1 items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2 py-1.5 focus-within:ring-2 focus-within:ring-brand-primary/50">
            <button
              onClick={() => fileRef.current?.click()}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              disabled={sending || uploadingAttachment}
              title="Attach file"
            >
              <Paperclip className="w-5 h-5 text-slate-500" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setGifUrl(null);
                  startAttachmentUpload(file);
                }
              }}
            />

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowEmojiPicker((prev) => !prev);
                  setShowGifPicker(false);
                }}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                title="Add emoji"
              >
                <Smile className="w-5 h-5" />
              </button>
              <EmojiPicker
                open={showEmojiPicker}
                onClose={() => setShowEmojiPicker(false)}
                onSelect={(emoji) => setInput((prev) => prev + emoji)}
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowGifPicker((prev) => !prev);
                  setShowEmojiPicker(false);
                }}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                title="Add GIF"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <GifPicker
                open={showGifPicker}
                onClose={() => setShowGifPicker(false)}
                onSelect={(url) => {
                  setAttachment(null);
                  setUploadedAttachment(null);
                  setUploadProgress(null);
                  setUploadingAttachment(false);
                  if (fileRef.current) fileRef.current.value = "";
                  setGifUrl(url);
                }}
              />
            </div>

            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder="Type a message..."
              className="flex-1 bg-transparent px-1 py-1.5 focus:outline-none"
            />
          </div>

          <button
            onClick={handleSend}
            disabled={sending || uploadingAttachment || (!input.trim() && !attachment && !gifUrl)}
            className="p-2.5 rounded-xl bg-brand-primary text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
