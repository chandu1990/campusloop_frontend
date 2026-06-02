"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FileUpload } from "@/components/ui/FileUpload";
import { api } from "@/lib/api";
import type { Event, User } from "@/lib/types";

const EVENT_TYPES = [
  "general",
  "alumni_meet",
  "annual_day",
  "hackathon",
  "faculty",
  "webinar",
  "sports",
  "other",
] as const;

const EVENT_STATUSES = ["draft", "published", "cancelled"] as const;

export interface EventFormValues {
  title: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string;
  event_type: string;
  status: string;
  max_attendees: string;
  creator_id: string;
}

interface EventFormModalProps {
  open: boolean;
  event?: Event | null;
  saving: boolean;
  token?: string | null;
  userRole?: string;
  currentUserId?: number;
  onClose: () => void;
  onSubmit: (values: EventFormValues, banner?: File) => Promise<void>;
}

function canSelectOrganizer(role?: string) {
  return role === "admin" || role === "staff";
}

function toDatetimeLocalValue(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultStartsAt() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  date.setMinutes(0, 0, 0);
  return toDatetimeLocalValue(date.toISOString());
}

function emptyForm(creatorId?: number): EventFormValues {
  return {
    title: "",
    description: "",
    location: "",
    starts_at: defaultStartsAt(),
    ends_at: "",
    event_type: "general",
    status: "published",
    max_attendees: "",
    creator_id: creatorId ? String(creatorId) : "",
  };
}

function formFromEvent(event: Event): EventFormValues {
  return {
    title: event.title,
    description: event.description || "",
    location: event.location || "",
    starts_at: toDatetimeLocalValue(event.starts_at),
    ends_at: toDatetimeLocalValue(event.ends_at),
    event_type: event.event_type,
    status: event.status,
    max_attendees: event.max_attendees ? String(event.max_attendees) : "",
    creator_id: String(event.creator.id),
  };
}

export function EventFormModal({
  open,
  event,
  saving,
  token,
  userRole,
  currentUserId,
  onClose,
  onSubmit,
}: EventFormModalProps) {
  const [form, setForm] = useState<EventFormValues>(emptyForm(currentUserId));
  const [bannerFiles, setBannerFiles] = useState<File[]>([]);
  const [organizers, setOrganizers] = useState<User[]>([]);

  const showOrganizerField = canSelectOrganizer(userRole);

  useEffect(() => {
    if (!open) return;
    setForm(event ? formFromEvent(event) : emptyForm(currentUserId));
    setBannerFiles([]);
  }, [open, event, currentUserId]);

  useEffect(() => {
    if (!open || !token || !showOrganizerField) return;

    Promise.all([
      api.getUsers(token, { role: "admin" }),
      api.getUsers(token, { role: "staff" }),
      api.getUsers(token, { role: "faculty" }),
    ]).then(([admins, staff, faculty]) => {
      const combined = [...admins.data, ...staff.data, ...faculty.data];
      const unique = combined.filter(
        (user, index, list) => list.findIndex((item) => item.id === user.id) === index
      );
      unique.sort((a, b) => a.full_name.localeCompare(b.full_name));
      setOrganizers(unique);
    });
  }, [open, token, showOrganizerField]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form, bannerFiles[0]);
  };

  const updateField = (field: keyof EventFormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-label="Close event form"
      />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-lg font-semibold">{event ? "Edit Event" : "Create Event"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Title"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            required
          />

          <div>
            <label className="block text-sm font-medium mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent min-h-[96px] focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
            />
          </div>

          <Input
            label="Location"
            value={form.location}
            onChange={(e) => updateField("location", e.target.value)}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Starts at"
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => updateField("starts_at", e.target.value)}
              required
            />
            <Input
              label="Ends at"
              type="datetime-local"
              value={form.ends_at}
              onChange={(e) => updateField("ends_at", e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Event type</label>
              <select
                value={form.event_type}
                onChange={(e) => updateField("event_type", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
              >
                {EVENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Status</label>
              <select
                value={form.status}
                onChange={(e) => updateField("status", e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
              >
                {EVENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Max attendees (optional)"
            type="number"
            min="1"
            value={form.max_attendees}
            onChange={(e) => updateField("max_attendees", e.target.value)}
          />

          {showOrganizerField && (
            <div>
              <label className="block text-sm font-medium mb-1.5">Organizer</label>
              <select
                value={form.creator_id}
                onChange={(e) => updateField("creator_id", e.target.value)}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-primary/50"
              >
                <option value="" disabled>
                  Select organizer
                </option>
                {organizers.map((organizer) => (
                  <option key={organizer.id} value={organizer.id}>
                    {organizer.full_name} ({organizer.role})
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1.5">
                This person is shown as &quot;Organized by&quot; on the event page.
              </p>
            </div>
          )}

          {!showOrganizerField && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
              You will be listed as the organizer for this event.
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5">Banner image (optional)</label>
            {event?.banner_url && bannerFiles.length === 0 && (
              <img
                src={event.banner_url}
                alt={event.title}
                className="w-full h-32 object-cover rounded-xl mb-3"
              />
            )}
            <FileUpload
              accept="image/*"
              files={bannerFiles}
              onChange={setBannerFiles}
              label="Upload event banner"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving || !form.title.trim() || !form.starts_at || (showOrganizerField && !form.creator_id)}>
              {saving ? "Saving..." : event ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function canCreateEvents(role?: string) {
  return role === "admin" || role === "staff" || role === "faculty";
}

export function canManageEvent(userId: number, userRole?: string, event?: Event) {
  if (!event) return false;
  if (userRole === "admin" || userRole === "staff") return true;
  return event.creator.id === userId;
}

export function isEventUpcoming(event: Event) {
  return new Date(event.starts_at) >= new Date();
}

export type EventListFilter = "upcoming" | "past";

export function parseEventListFilter(value: string | null | undefined): EventListFilter {
  return value === "past" ? "past" : "upcoming";
}

export function eventListFilterFromEvent(event: Event): EventListFilter {
  return isEventUpcoming(event) ? "upcoming" : "past";
}

export function eventsListHref(filter: EventListFilter = "upcoming") {
  return filter === "past" ? "/dashboard/events?filter=past" : "/dashboard/events";
}

export function eventDetailHref(eventId: number, filter: EventListFilter = "upcoming") {
  return filter === "past"
    ? `/dashboard/events/${eventId}?filter=past`
    : `/dashboard/events/${eventId}`;
}

function buildEventPayload(values: EventFormValues, includeOrganizer = false) {
  const payload: Record<string, unknown> = {
    title: values.title.trim(),
    description: values.description.trim(),
    location: values.location.trim(),
    starts_at: new Date(values.starts_at).toISOString(),
    ends_at: values.ends_at ? new Date(values.ends_at).toISOString() : null,
    event_type: values.event_type,
    status: values.status,
    max_attendees: values.max_attendees ? Number(values.max_attendees) : null,
  };

  if (includeOrganizer && values.creator_id) {
    payload.creator_id = Number(values.creator_id);
  }

  return payload;
}

export { buildEventPayload };
