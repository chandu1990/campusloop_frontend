"use client";

import { useEffect, useRef } from "react";

const EMOJI_GROUPS = [
  {
    label: "Smileys",
    emojis: ["😀", "😁", "😂", "🤣", "😊", "😍", "🥰", "😘", "😎", "🤩", "🙂", "😉", "😢", "😭", "😡", "🤔"],
  },
  {
    label: "Gestures",
    emojis: ["👍", "👏", "🙌", "🤝", "🙏", "💪", "✌️", "🤞", "👋", "🫶", "❤️", "🔥", "⭐", "✨", "🎉", "🎊"],
  },
  {
    label: "School",
    emojis: ["🎓", "📚", "✏️", "🏫", "📝", "💡", "🏆", "🥇", "📖", "🧑‍🎓", "👨‍🏫", "👩‍🏫", "🎯", "📣", "🚀", "💯"],
  },
];

interface EmojiPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (emoji: string) => void;
}

export function EmojiPicker({ open, onClose, onSelect }: EmojiPickerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      className="absolute bottom-full left-0 mb-2 w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-3 z-20"
    >
      <div className="space-y-3 max-h-52 overflow-y-auto">
        {EMOJI_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-xs font-medium text-slate-500 mb-1">{group.label}</p>
            <div className="grid grid-cols-8 gap-1">
              {group.emojis.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onSelect(emoji);
                    onClose();
                  }}
                  className="h-8 w-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-lg leading-none"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
