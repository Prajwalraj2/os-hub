/**
 * Admin Create Event Page
 */

import Link from "next/link";
import { EventForm } from "@/components/admin/events";

export default function NewEventPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/admin/events/list"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Back to Events
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Create New Event</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add a new conference, summit, hackathon, or workshop
        </p>
      </div>

      {/* Form */}
      <EventForm mode="create" />
    </div>
  );
}
