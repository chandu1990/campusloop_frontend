"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, MoreVertical, Trash2 } from "lucide-react";
import clsx from "clsx";

interface ChatOptionsMenuProps {
  onClear: () => void;
  onDelete: () => void;
}

export function ChatOptionsMenu({ onClear, onDelete }: ChatOptionsMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div className="relative ml-auto" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label="Chat options"
      >
        <MoreVertical className="w-5 h-5 text-slate-500" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg z-20 py-1">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onClear();
            }}
            className={clsx(
              "flex w-full items-center gap-2 px-4 py-2.5 text-sm text-left",
              "hover:bg-slate-50 dark:hover:bg-slate-800"
            )}
          >
            <Eraser className="w-4 h-4" />
            Clear chat
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className={clsx(
              "flex w-full items-center gap-2 px-4 py-2.5 text-sm text-left text-red-600",
              "hover:bg-red-50 dark:hover:bg-red-950/30"
            )}
          >
            <Trash2 className="w-4 h-4" />
            Delete conversation
          </button>
        </div>
      )}
    </div>
  );
}
