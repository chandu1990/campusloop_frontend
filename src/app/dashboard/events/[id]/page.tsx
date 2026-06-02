"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { EventAttendeesModal } from "@/components/events/EventAttendeesModal";
import {
  buildEventPayload,
  eventsListHref,
  eventListFilterFromEvent,
  parseEventListFilter,
  EventFormModal,
  type EventFormValues,
} from "@/components/events/EventFormModal";
import {
  EventDetailHeader,
  EventDetailView,
} from "@/components/events/EventDetailView";
import {
  rsvpConfirmationMessage,
  type RsvpStatus,
} from "@/components/events/EventRsvpActions";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import type { Event } from "@/lib/types";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { token, user } = useAuth();
  const eventId = Number(params.id);
  const listFilter = parseEventListFilter(searchParams.get("filter"));

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [rsvping, setRsvping] = useState(false);
  const [rsvpMessage, setRsvpMessage] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attendeesOpen, setAttendeesOpen] = useState(false);

  useEffect(() => {
    if (!token || !eventId) return;

    setLoading(true);
    api
      .getEvent(token, eventId)
      .then(({ event: loadedEvent }) => setEvent(loadedEvent))
      .catch(() => router.push("/dashboard/events"))
      .finally(() => setLoading(false));
  }, [token, eventId, router]);

  const handleRsvp = async (status: RsvpStatus) => {
    if (!token || !event || rsvping) return;
    setRsvping(true);
    setRsvpMessage(null);
    try {
      const { event: updatedEvent } = await api.rsvpEvent(token, event.id, status);
      setEvent(updatedEvent);
      setRsvpMessage(rsvpConfirmationMessage(updatedEvent.title, status));
      setTimeout(() => setRsvpMessage(null), 4000);
    } catch {
      setRsvpMessage("Could not save your response. Please try again.");
      setTimeout(() => setRsvpMessage(null), 4000);
    } finally {
      setRsvping(false);
    }
  };

  const handleSubmit = async (values: EventFormValues, banner?: File) => {
    if (!token || !event) return;
    setSaving(true);
    try {
      const payload = buildEventPayload(
        values,
        user.role === "admin" || user.role === "staff"
      );
      const { event: updatedEvent } = await api.updateEvent(token, event.id, payload, banner);
      setEvent(updatedEvent);
      setFormOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !event) return;
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    const backHref = eventsListHref(
      searchParams.get("filter") ? listFilter : eventListFilterFromEvent(event)
    );
    await api.deleteEvent(token, event.id);
    router.push(backHref);
  };

  if (!token || !user) return null;

  const backHref = event
    ? eventsListHref(searchParams.get("filter") ? listFilter : eventListFilterFromEvent(event))
    : eventsListHref(listFilter);

  return (
    <DashboardLayout>
      <DashboardPageShell width="wide">
        <EventDetailHeader backHref={backHref} />

        {rsvpMessage && (
          <div className="mb-4 rounded-xl bg-brand-primary/10 text-brand-primary px-4 py-3 text-sm font-medium">
            {rsvpMessage}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : event ? (
          <EventDetailView
            event={event}
            userId={user.id}
            userRole={user.role}
            rsvping={rsvping}
            onRsvp={handleRsvp}
            onEdit={() => setFormOpen(true)}
            onDelete={handleDelete}
            onViewAttendees={() => setAttendeesOpen(true)}
          />
        ) : null}
      </DashboardPageShell>

      {event && (
        <>
          <EventFormModal
            open={formOpen}
            event={event}
            saving={saving}
            token={token}
            userRole={user.role}
            currentUserId={user.id}
            onClose={() => setFormOpen(false)}
            onSubmit={handleSubmit}
          />

          <EventAttendeesModal
            open={attendeesOpen}
            event={event}
            token={token}
            onClose={() => setAttendeesOpen(false)}
          />
        </>
      )}
    </DashboardLayout>
  );
}
