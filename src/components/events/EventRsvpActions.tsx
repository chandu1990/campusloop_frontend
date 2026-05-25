"use client";

import clsx from "clsx";
import { Button } from "@/components/ui/Button";

export type RsvpStatus = "going" | "maybe" | "not_going";

export const RSVP_OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: "going", label: "Going" },
  { value: "maybe", label: "Maybe" },
  { value: "not_going", label: "Can't go" },
];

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
    <div className="flex flex-col items-end gap-2">
      <p className="text-xs text-slate-500">Will you attend?</p>
      <div className="flex flex-wrap justify-end gap-2">
        {RSVP_OPTIONS.map(({ value, label }) => {
          const isActive = currentStatus === value;

          return (
            <Button
              key={value}
              size="sm"
              variant={isActive ? "primary" : "outline"}
              disabled={saving}
              onClick={() => onSelect(value)}
              className={clsx(isActive && value === "not_going" && "bg-slate-600 border-slate-600")}
            >
              {saving && isActive ? "Saving..." : label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
