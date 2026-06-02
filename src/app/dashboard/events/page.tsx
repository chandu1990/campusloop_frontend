"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Calendar, MapPin, MoreVertical, Pencil, Plus, Trash2, Users } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { DashboardPageShell } from "@/components/layout/DashboardPageShell";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import {
  buildEventPayload,
  canCreateEvents,
  canManageEvent,
  eventDetailHref,
  eventsListHref,
  isEventUpcoming,
  parseEventListFilter,
  EventFormModal,
  type EventFormValues,
} from "@/components/events/EventFormModal";
import { EventAttendeesModal } from "@/components/events/EventAttendeesModal";
import {
  EventRsvpActions,
  canUserRsvpToEvents,
  rsvpConfirmationMessage,
  type RsvpStatus,
} from "@/components/events/EventRsvpActions";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import type { Event } from "@/lib/types";

export default function EventsPage() {
  const { token, user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const filter = parseEventListFilter(searchParams.get("filter"));
  const [events, setEvents] = useState<Event[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [perPage, setPerPage] = useState(20);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [saving, setSaving] = useState(false);
  const [rsvpingEventId, setRsvpingEventId] = useState<number | null>(null);
  const [rsvpMessage, setRsvpMessage] = useState<string | null>(null);
  const [attendeesEvent, setAttendeesEvent] = useState<Event | null>(null);
  const [manageMenuEventId, setManageMenuEventId] = useState<number | null>(null);

  const canManage = canCreateEvents(user?.role);

  const loadEvents = async (pageOverride?: number) => {
    if (!token) return;
    const currentPage = pageOverride ?? page;
    setLoading(true);
    try {
      const { data, meta } = await api.getEvents(token, filter, currentPage);
      if (data.length === 0 && meta.current_page > 1) {
        setPage(meta.current_page - 1);
        return;
      }
      setEvents(data);
      setTotalPages(meta.total_pages);
      setTotalCount(meta.total_count);
      setPerPage(meta.per_page);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [filter]);

  useEffect(() => {
    loadEvents();
  }, [token, filter, page]);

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
      <DashboardPageShell
        title="Events"
        subtitle="Discover upcoming gatherings and revisit past community moments."
        actions={
          <>
            {canManage && (
              <Button size="sm" onClick={openCreateForm}>
                <Plus className="w-4 h-4 mr-2" />
                Create Event
              </Button>
            )}
            {(["upcoming", "past"] as const).map((f) => (
              <button
                key={f}
                onClick={() => router.replace(eventsListHref(f))}
                className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                  filter === f
                    ? "bg-brand-primary text-white shadow-sm shadow-brand-primary/20"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-brand-primary/30"
                }`}
              >
                {f}
              </button>
            ))}
          </>
        }
      >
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
          <>
            <div className="space-y-4">
            {events.map((event) => {
              const showManageActions =
                user && canManageEvent(user.id, user.role, event) && isEventUpcoming(event);
              const showEventFooter = filter === "upcoming" && event.status === "published";
              const showRsvp = showEventFooter && canUserRsvpToEvents(user?.role);

              return (
                <Card key={event.id} className="overflow-hidden">
                  <div className="relative">
                    <Link href={eventDetailHref(event.id, filter)} className="block group">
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
                    {showManageActions && (
                      <div className="absolute top-3 right-3">
                        <button
                          type="button"
                          onClick={() =>
                            setManageMenuEventId((id) => (id === event.id ? null : event.id))
                          }
                          className="p-2 rounded-xl bg-black/40 text-white hover:bg-black/55 backdrop-blur-sm"
                          aria-label="Event options"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        {manageMenuEventId === event.id && (
                          <>
                            <button
                              type="button"
                              className="fixed inset-0 z-10"
                              aria-label="Close menu"
                              onClick={() => setManageMenuEventId(null)}
                            />
                            <div className="absolute right-0 top-full mt-1 z-20 min-w-[140px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setManageMenuEventId(null);
                                  openEditForm(event);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
                              >
                                <Pencil className="w-4 h-4" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setManageMenuEventId(null);
                                  handleDelete(event);
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                              >
                                <Trash2 className="w-4 h-4" />
                                Delete
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="min-w-0">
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
                        <Link href={eventDetailHref(event.id, filter)}>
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

                    {showEventFooter && (
                      <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                        {showRsvp && (
                          <EventRsvpActions
                            currentStatus={event.current_user_rsvp}
                            saving={rsvpingEventId === event.id}
                            onSelect={(status) => handleRsvp(event.id, status)}
                          />
                        )}
                        <Link
                          href={eventDetailHref(event.id, filter)}
                          className={`inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline shrink-0 ${showRsvp ? "" : "sm:ml-auto"}`}
                        >
                          View details
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              totalCount={totalCount}
              perPage={perPage}
              onPageChange={setPage}
            />
          </>
        )}
      </DashboardPageShell>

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
