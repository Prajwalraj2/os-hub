/**
 * Admin Edit Event Page
 */

import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventForm } from "@/components/admin/events";
import { DeleteEventButton } from "@/components/admin/events";

interface EditEventPageProps {
  params: Promise<{ id: string }>;
}

async function getEvent(id: string) {
  const event = await prisma.event.findUnique({
    where: { id },
  });

  if (!event) return null;

  return {
    ...event,
    startDate: event.startDate?.toISOString() || null,
    endDate: event.endDate?.toISOString() || null,
    cfpDeadline: event.cfpDeadline?.toISOString() || null,
    registrationDeadline: event.registrationDeadline?.toISOString() || null,
    earlyBirdDeadline: event.earlyBirdDeadline?.toISOString() || null,
    createdAt: event.createdAt.toISOString(),
    updatedAt: event.updatedAt.toISOString(),
  };
}

export default async function EditEventPage({ params }: EditEventPageProps) {
  const { id } = await params;
  const event = await getEvent(id);

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/admin/events/list"
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-2"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Back to Events
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Edit Event</h1>
          <p className="mt-1 text-sm text-slate-500">{event.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/events/${event.slug}`}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
            View on Site
          </Link>
          <DeleteEventButton eventId={event.id} eventName={event.name} />
        </div>
      </div>

      {/* Form */}
      <EventForm event={event} mode="edit" />
    </div>
  );
}
