"use client";

import { useEffect, useState } from "react";
import { X, Users } from "lucide-react";
import clsx from "clsx";
import { Avatar } from "@/components/ui/Avatar";
import { api } from "@/lib/api";
import type { Event, EventRsvpEntry, EventRsvpsResponse } from "@/lib/types";

type AttendeeTab = "going" | "maybe" | "not_going";

const TABS: { key: AttendeeTab; label: string }[] = [
  { key: "going", label: "Going" },
  { key: "maybe", label: "Maybe" },
  { key: "not_going", label: "Can't go" },
];

interface EventAttendeesModalProps {
  open: boolean;
  event: Event | null;
  token: string | null;
  onClose: () => void;
}

export function EventAttendeesModal({ open, event, token, onClose }: EventAttendeesModalProps) {
  const [activeTab, setActiveTab] = useState<AttendeeTab>("going");
  const [data, setData] = useState<EventRsvpsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !event || !token) return;

    setLoading(true);
    setError(null);
    setActiveTab("going");

    api
      .getEventRsvps(token, event.id)
      .then(setData)
      .catch(() => setError("Could not load attendee list."))
      .finally(() => setLoading(false));
  }, [open, event, token]);

  if (!open || !event) return null;

  const attendees = data?.[activeTab] ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-label="Close attendee list"
      />
      <div className="relative w-full max-w-lg max-h-[85vh] overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold">Event responses</h2>
            <p className="text-sm text-slate-500 mt-1">{event.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pt-4">
          <div className="flex gap-2">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={clsx(
                  "px-3 py-1.5 rounded-xl text-sm font-medium transition-colors",
                  activeTab === key
                    ? "bg-brand-primary text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                )}
              >
                {label} ({data?.counts[key] ?? 0})
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : error ? (
            <p className="text-center text-red-500 py-8">{error}</p>
          ) : attendees.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              <p className="text-sm text-slate-500">No responses in this category yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attendees.map((entry) => (
                <AttendeeRow key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AttendeeRow({ entry }: { entry: EventRsvpEntry }) {
  const { user } = entry;

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
      <Avatar name={user.full_name} src={user.profile_photo_url} size="md" />
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{user.full_name}</p>
        <p className="text-xs text-slate-500 capitalize">
          {user.role}
          {user.batch_year ? ` · Class of ${user.batch_year}` : ""}
          {user.branch ? ` · ${user.branch.name}` : ""}
        </p>
      </div>
      <p className="text-xs text-slate-400 flex-shrink-0">
        {new Date(entry.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })}
      </p>
    </div>
  );
}
