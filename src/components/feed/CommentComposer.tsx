"use client";

import { useState } from "react";
import { Send, Smile, ImageIcon, X } from "lucide-react";
import { EmojiPicker } from "@/components/ui/EmojiPicker";
import { GifPicker } from "@/components/ui/GifPicker";

interface CommentComposerProps {
  value: string;
  gifUrl: string | null;
  submitting?: boolean;
  onChange: (value: string) => void;
  onGifChange: (gifUrl: string | null) => void;
  onSubmit: () => void;
}

export function CommentComposer({
  value,
  gifUrl,
  submitting = false,
  onChange,
  onGifChange,
  onSubmit,
}: CommentComposerProps) {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);

  const canSubmit = (value.trim().length > 0 || gifUrl) && !submitting;

  return (
    <div className="space-y-2">
      {gifUrl && (
        <div className="relative inline-block">
          <img src={gifUrl} alt="Selected GIF" className="max-h-32 rounded-xl border border-slate-200 dark:border-slate-700" />
          <button
            type="button"
            onClick={() => onGifChange(null)}
            className="absolute -top-2 -right-2 p-1 rounded-full bg-slate-900 text-white hover:bg-slate-700"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <div className="relative flex-1">
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2 py-1.5 focus-within:ring-2 focus-within:ring-brand-primary/50">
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
                <Smile className="w-4 h-4" />
              </button>
              <EmojiPicker
                open={showEmojiPicker}
                onClose={() => setShowEmojiPicker(false)}
                onSelect={(emoji) => onChange(value + emoji)}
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
                <ImageIcon className="w-4 h-4" />
              </button>
              <GifPicker
                open={showGifPicker}
                onClose={() => setShowGifPicker(false)}
                onSelect={onGifChange}
              />
            </div>

            <input
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && canSubmit && (e.preventDefault(), onSubmit())}
              placeholder="Write a comment..."
              className="flex-1 bg-transparent px-1 py-1.5 text-sm focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="p-2.5 rounded-xl bg-brand-primary text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
