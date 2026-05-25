"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, MapPin, Pencil, Plus, Trash2, Users } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  buildEventPayload,
  canCreateEvents,
  canManageEvent,
  EventFormModal,
  type EventFormValues,
} from "@/components/events/EventFormModal";
import { EventAttendeesModal } from "@/components/events/EventAttendeesModal";
import {
  EventRsvpActions,
  rsvpConfirmationMessage,
  type RsvpStatus,
} from "@/components/events/EventRsvpActions";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import type { Event } from "@/lib/types";

export default function EventsPage() {
  const { token, user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [filter, setFilter] = useState("upcoming");
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [saving, setSaving] = useState(false);
  const [rsvpingEventId, setRsvpingEventId] = useState<number | null>(null);
  const [rsvpMessage, setRsvpMessage] = useState<string | null>(null);
  const [attendeesEvent, setAttendeesEvent] = useState<Event | null>(null);

  const canManage = canCreateEvents(user?.role);

  const loadEvents = async () => {
    if (!token) return;
    setLoading(true);
    const { data } = await api.getEvents(token, filter);
    setEvents(data);
    setLoading(false);
  };

  useEffect(() => {
    loadEvents();
  }, [token, filter]);

  const handleRsvp = async (eventId: number, status: RsvpStatus) => {
    if (!token || rsvpingEventId) return;
    setRsvpingEventId(eventId);
    setRsvpMessage(null);
    try {
      const { event: updatedEvent } = await api.rsvpEvent(token, eventId, status);
      setEvents((prev) =>
        prev.map((event) => (event.id === eventId ? { ...event, ...updatedEvent } : event))
      );
      setRsvpMessage(rsvpConfirmationMessage(updatedEvent.title, status));
      setTimeout(() => setRsvpMessage(null), 4000);
    } catch {
      setRsvpMessage("Could not save your response. Please try again.");
      setTimeout(() => setRsvpMessage(null), 4000);
    } finally {
      setRsvpingEventId(null);
    }
  };

  const openCreateForm = () => {
    setEditingEvent(null);
    setFormOpen(true);
  };

  const openEditForm = (event: Event) => {
    setEditingEvent(event);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingEvent(null);
  };

  const handleSubmit = async (values: EventFormValues, banner?: File) => {
    if (!token) return;
    setSaving(true);
    try {
      const payload = buildEventPayload(
        values,
        user?.role === "admin" || user?.role === "staff"
      );
      if (editingEvent) {
        await api.updateEvent(token, editingEvent.id, payload, banner);
      } else {
        await api.createEvent(token, payload, banner);
      }
      closeForm();
      await loadEvents();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event: Event) => {
    if (!token) return;
    if (!window.confirm(`Delete "${event.title}"? This cannot be undone.`)) return;
    await api.deleteEvent(token, event.id);
    await loadEvents();
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold">Events</h1>
          <div className="flex flex-wrap items-center gap-2">
            {canManage && (
              <Button size="sm" onClick={openCreateForm}>
                <Plus className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            )}
            {["upcoming", "past"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
                  filter === f ? "bg-brand-primary text-white" : "bg-slate-100 dark:bg-slate-800"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {rsvpMessage && (
          <div className="mb-4 rounded-xl bg-brand-primary/10 text-brand-primary px-4 py-3 text-sm font-medium">
            {rsvpMessage}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : events.length === 0 ? (
          <Card className="p-12 text-center">
            <Calendar className="w-12 h-12 mx-auto text-slate-300 mb-4" />
            <p className="text-slate-500 mb-4">No {filter} events yet</p>
            {canManage && (
              <Button size="sm" onClick={openCreateForm}>
                <Plus className="w-4 h-4 mr-2" />
                Create your first event
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-4">
            {events.map((event) => {
              const showManageActions = user && canManageEvent(user.id, user.role, event);

              return (
                <Card key={event.id} className="overflow-hidden">
                  <Link href={`/dashboard/events/${event.id}`} className="block group">
                    {event.banner_url ? (
                      <img
                        src={event.banner_url}
                        alt={event.title}
                        className="h-40 w-full object-cover group-hover:opacity-95 transition-opacity"
                      />
                    ) : (
                      <div className="h-40 bg-gradient-to-r from-brand-primary to-brand-secondary group-hover:opacity-95 transition-opacity" />
                    )}
                  </Link>
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-medium text-brand-primary capitalize">
                            {event.event_type.replace(/_/g, " ")}
                          </span>
                          {event.status !== "published" && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 capitalize">
                              {event.status}
                            </span>
                          )}
                        </div>
                        <Link href={`/dashboard/events/${event.id}`}>
                          <h3 className="text-xl font-semibold mt-1 hover:text-brand-primary transition-colors">
                            {event.title}
                          </h3>
                        </Link>
                        <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm line-clamp-2">
                          {event.description}
                        </p>
                        <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(event.starts_at).toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "long",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {event.location}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {showManageActions ? (
                              <button
                                type="button"
                                onClick={() => setAttendeesEvent(event)}
                                className="hover:text-brand-primary hover:underline"
                              >
                                {event.rsvps_count} going · View responses
                              </button>
                            ) : (
                              <span>{event.rsvps_count} going</span>
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 flex-shrink-0">
                        <Link
                          href={`/dashboard/events/${event.id}`}
                          className="inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 border-2 border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white px-4 py-2 text-sm"
                        >
                          View Event
                        </Link>
                        {showManageActions && (
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => openEditForm(event)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDelete(event)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        )}
                        {filter === "upcoming" && event.status === "published" && (
                          <EventRsvpActions
                            currentStatus={event.current_user_rsvp}
                            saving={rsvpingEventId === event.id}
                            onSelect={(status) => handleRsvp(event.id, status)}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <EventFormModal
        open={formOpen}
        event={editingEvent}
        saving={saving}
        token={token}
        userRole={user?.role}
        currentUserId={user?.id}
        onClose={closeForm}
        onSubmit={handleSubmit}
      />

      <EventAttendeesModal
        open={!!attendeesEvent}
        event={attendeesEvent}
        token={token}
        onClose={() => setAttendeesEvent(null)}
      />
    </DashboardLayout>
  );
}
