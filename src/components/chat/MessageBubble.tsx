"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { FileIcon, Loader2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import type { Message } from "@/lib/types";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  attachmentPreviewUrl?: string;
  onAttachmentLoaded?: (messageId: number) => void;
}

function isVideoMessage(message: Message) {
  return (
    message.message_type === "video" ||
    message.attachment_content_type?.startsWith("video/")
  );
}

function isImageMessage(message: Message) {
  return (
    message.message_type === "image" ||
    message.attachment_content_type?.startsWith("image/")
  );
}

function MediaAttachment({
  message,
  isOwn,
  attachmentPreviewUrl,
  onAttachmentLoaded,
}: {
  message: Message;
  isOwn: boolean;
  attachmentPreviewUrl?: string;
  onAttachmentLoaded?: (messageId: number) => void;
}) {
  const remoteUrl = message.attachment_url;
  const displaySrc = attachmentPreviewUrl || remoteUrl;
  const remoteReadyRef = useRef(false);
  const [loaded, setLoaded] = useState(Boolean(attachmentPreviewUrl));
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    remoteReadyRef.current = false;
  }, [message.id]);

  useEffect(() => {
    if (attachmentPreviewUrl) {
      setLoaded(true);
      setFailed(false);
      return;
    }

    if (remoteReadyRef.current && remoteUrl) {
      setLoaded(true);
      setFailed(false);
      return;
    }

    setLoaded(false);
    setFailed(false);
  }, [attachmentPreviewUrl, remoteUrl]);

  useEffect(() => {
    if (!attachmentPreviewUrl || !remoteUrl) return;

    const swapToRemote = () => {
      remoteReadyRef.current = true;
      onAttachmentLoaded?.(message.id);
    };

    if (isImageMessage(message)) {
      const img = new Image();
      img.onload = swapToRemote;
      img.onerror = swapToRemote;
      img.src = remoteUrl;
      return;
    }

    if (isVideoMessage(message)) {
      const video = document.createElement("video");
      video.preload = "auto";
      video.oncanplay = swapToRemote;
      video.onerror = swapToRemote;
      video.src = remoteUrl;
      return () => {
        video.src = "";
      };
    }
  }, [
    attachmentPreviewUrl,
    remoteUrl,
    message.id,
    message.message_type,
    message.attachment_content_type,
    onAttachmentLoaded,
  ]);

  useEffect(() => {
    if (attachmentPreviewUrl || !remoteUrl) return;

    if (isImageMessage(message)) {
      const img = new Image();
      img.onload = () => setLoaded(true);
      img.onerror = () => setFailed(true);
      img.src = remoteUrl;
      return;
    }

    if (isVideoMessage(message)) {
      const video = document.createElement("video");
      video.preload = "auto";
      video.oncanplay = () => setLoaded(true);
      video.onerror = () => setFailed(true);
      video.src = remoteUrl;
      return () => {
        video.src = "";
      };
    }
  }, [attachmentPreviewUrl, remoteUrl, message.message_type, message.attachment_content_type]);

  if (!displaySrc) return null;

  const showSpinner = !loaded && !failed;

  if (isVideoMessage(message)) {
    return (
      <div className="mt-2 relative inline-block max-w-full">
        <video
          src={displaySrc}
          controls
          playsInline
          preload="auto"
          onLoadedData={() => setLoaded(true)}
          onCanPlay={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className="rounded-lg max-w-full max-h-72 bg-black"
        />
        {showSpinner && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/30">
            <Loader2 className="w-6 h-6 animate-spin text-white/80" />
          </div>
        )}
        {failed && (
          <p className={clsx("text-xs mt-1", isOwn ? "text-white/80" : "text-slate-500")}>
            Could not load video
          </p>
        )}
      </div>
    );
  }

  if (isImageMessage(message)) {
    return (
      <div className="mt-2 relative inline-block max-w-full">
        <img
          src={displaySrc}
          alt="Shared image"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className="rounded-lg max-w-full max-h-72 object-contain"
        />
        {showSpinner && (
          <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-black/10 dark:bg-white/10">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        )}
        {failed && (
          <p className={clsx("text-xs mt-1", isOwn ? "text-white/80" : "text-slate-500")}>
            Could not load image
          </p>
        )}
      </div>
    );
  }

  return (
    <a
      href={displaySrc}
      target="_blank"
      rel="noopener noreferrer"
      className={clsx(
        "mt-2 inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm underline",
        isOwn ? "text-white/90" : "text-brand-primary"
      )}
    >
      <FileIcon className="w-4 h-4" />
      Open attachment
    </a>
  );
}

export function MessageBubble({
  message,
  isOwn,
  attachmentPreviewUrl,
  onAttachmentLoaded,
}: MessageBubbleProps) {
  const time = new Date(message.created_at).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={clsx("flex gap-2 mb-3", isOwn ? "flex-row-reverse" : "flex-row")}>
      {!isOwn && (
        <Avatar name={message.user.full_name} src={message.user.profile_photo_url} size="sm" />
      )}
      <div className={clsx("max-w-[70%]", isOwn ? "items-end" : "items-start")}>
        {!isOwn && (
          <p className="text-xs text-slate-500 mb-1 ml-1">{message.user.full_name}</p>
        )}
        <div
          className={clsx(
            "px-4 py-2.5 rounded-2xl text-sm",
            isOwn
              ? "bg-brand-primary text-white rounded-br-md"
              : "bg-slate-100 dark:bg-slate-800 text-foreground rounded-bl-md"
          )}
        >
          {message.content && <p className="whitespace-pre-wrap">{message.content}</p>}
          {message.gif_url && (
            <img
              src={message.gif_url}
              alt="GIF"
              className="mt-2 rounded-lg max-w-full max-h-72 object-contain"
            />
          )}
          <MediaAttachment
            message={message}
            isOwn={isOwn}
            attachmentPreviewUrl={attachmentPreviewUrl}
            onAttachmentLoaded={onAttachmentLoaded}
          />
        </div>
        <p className={clsx("text-[10px] text-slate-400 mt-1", isOwn ? "text-right mr-1" : "ml-1")}>
          {time}
        </p>
      </div>
    </div>
  );
}
