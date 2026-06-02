"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Pencil,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { EventAttendeesModal } from "@/components/events/EventAttendeesModal";
import { EventRsvpActions, canUserRsvpToEvents, type RsvpStatus } from "@/components/events/EventRsvpActions";
import { canManageEvent, isEventUpcoming } from "@/components/events/EventFormModal";
import type { Event } from "@/lib/types";

function formatEventDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface EventDetailViewProps {
  event: Event;
  userId: number;
  userRole?: string;
  rsvping: boolean;
  onRsvp: (status: RsvpStatus) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onViewAttendees?: () => void;
}

export function EventDetailView({
  event,
  userId,
  userRole,
  rsvping,
  onRsvp,
  onEdit,
  onDelete,
  onViewAttendees,
}: EventDetailViewProps) {
  const isUpcoming = isEventUpcoming(event);
  const canManage = canManageEvent(userId, userRole, event);
  const showRsvp = isUpcoming && event.status === "published" && canUserRsvpToEvents(userRole);

  return (
    <Card className="overflow-hidden">
      {event.banner_url ? (
        <div className="bg-slate-100 dark:bg-slate-900">
          <img
            src={event.banner_url}
            alt={event.title}
            className="w-full max-h-[520px] object-contain mx-auto"
          />
        </div>
      ) : (
        <div className="h-56 sm:h-72 bg-gradient-to-r from-brand-primary to-brand-secondary" />
      )}

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-xs font-medium text-brand-primary capitalize px-2.5 py-1 rounded-full bg-brand-primary/10">
            {event.event_type.replace(/_/g, " ")}
          </span>
          {event.status !== "published" && (
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 capitalize">
              {event.status}
            </span>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold">{event.title}</h1>

            {event.description && (
              <p className="text-slate-600 dark:text-slate-400 mt-4 text-base leading-relaxed whitespace-pre-wrap">
                {event.description}
              </p>
            )}

            <div className="mt-8 space-y-4">
              <DetailRow icon={Calendar} label="Starts">
                {formatEventDate(event.starts_at)}
              </DetailRow>

              {event.ends_at && (
                <DetailRow icon={Calendar} label="Ends">
                  {formatEventDate(event.ends_at)}
                </DetailRow>
              )}

              {event.location && (
                <DetailRow icon={MapPin} label="Location">
                  {event.location}
                </DetailRow>
              )}

              {event.branch && (
                <DetailRow icon={MapPin} label="Campus">
                  {event.branch.name}
                </DetailRow>
              )}

              <DetailRow icon={Users} label="Attendees">
                {canManage && onViewAttendees ? (
                  <button
                    type="button"
                    onClick={onViewAttendees}
                    className="text-brand-primary hover:underline"
                  >
                    {event.rsvps_count} going · View all responses
                  </button>
                ) : (
                  <span>{event.rsvps_count} going</span>
                )}
              </DetailRow>

              {event.max_attendees && (
                <DetailRow icon={Users} label="Capacity">
                  {event.max_attendees} max attendees
                </DetailRow>
              )}

              <DetailRow icon={User} label="Organized by">
                <div className="flex items-center gap-2">
                  <Avatar
                    name={event.creator.full_name}
                    src={event.creator.profile_photo_url}
                    size="sm"
                  />
                  <span>{event.creator.full_name}</span>
                  <span className="text-slate-400 capitalize">({event.creator.role})</span>
                </div>
              </DetailRow>
            </div>
          </div>

          <div className="flex flex-col items-stretch sm:items-end gap-3 lg:min-w-[240px]">
            {canManage && isUpcoming && onEdit && onDelete && (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={onEdit}>
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button size="sm" variant="outline" onClick={onDelete}>
                  <Trash2 className="w-4 h-4 mr-2 text-red-500" />
                  Delete
                </Button>
              </div>
            )}

            {showRsvp && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
                <EventRsvpActions
                  currentStatus={event.current_user_rsvp}
                  saving={rsvping}
                  onSelect={onRsvp}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Calendar;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <Icon className="w-5 h-5 text-brand-primary mt-0.5 flex-shrink-0" />
      <div>
        <p className="font-medium text-slate-700 dark:text-slate-300">{label}</p>
        <div className="text-slate-600 dark:text-slate-400 mt-0.5">{children}</div>
      </div>
    </div>
  );
}

export function EventDetailHeader({ backHref = "/dashboard/events" }: { backHref?: string }) {
  return (
    <Link
      href={backHref}
      className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-primary mb-6"
    >
      <ArrowLeft className="w-4 h-4" />
      Back to Events
    </Link>
  );
}
