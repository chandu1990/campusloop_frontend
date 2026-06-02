"use client";

import clsx from "clsx";

export type RsvpStatus = "going" | "maybe" | "not_going";

export const RSVP_OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: "going", label: "Going" },
  { value: "maybe", label: "Maybe" },
  { value: "not_going", label: "Can't go" },
];

export function canUserRsvpToEvents(role?: string) {
  return role !== "admin";
}

export function rsvpConfirmationMessage(title: string, status: RsvpStatus) {
  switch (status) {
    case "going":
      return `You're going to ${title}!`;
    case "maybe":
      return `Marked as maybe for ${title}.`;
    case "not_going":
      return `Marked as not attending ${title}.`;
  }
}

interface EventRsvpActionsProps {
  currentStatus?: string | null;
  saving: boolean;
  onSelect: (status: RsvpStatus) => void;
}

export function EventRsvpActions({ currentStatus, saving, onSelect }: EventRsvpActionsProps) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500 mb-2">Will you attend?</p>
      <div
        className="inline-flex w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 p-1"
        role="group"
        aria-label="RSVP"
      >
        {RSVP_OPTIONS.map(({ value, label }) => {
          const isActive = currentStatus === value;

          return (
            <button
              key={value}
              type="button"
              disabled={saving}
              onClick={() => onSelect(value)}
              className={clsx(
                "flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? value === "not_going"
                    ? "bg-slate-600 text-white shadow-sm"
                    : "bg-brand-primary text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-brand-primary"
              )}
            >
              {saving && isActive ? "Saving..." : label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
