"use client";

/**
 * Event Status Badge Component
 * 
 * Displays the status of an event (upcoming, ongoing, past) based on dates.
 */

import { getEventStatus } from "@/lib/types/events";

interface EventStatusBadgeProps {
  startDate: Date | string | null;
  endDate: Date | string | null;
  className?: string;
}

// Dark-safe status colours (the shared getStatusColor is light-only).
const STATUS_COLOR: Record<string, string> = {
  upcoming: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  ongoing: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  past: "bg-muted text-muted-foreground",
};

export function EventStatusBadge({ startDate, endDate, className = "" }: EventStatusBadgeProps) {
  const status = getEventStatus(startDate, endDate);
  const colorClass = STATUS_COLOR[status] || "bg-muted text-muted-foreground";

  if (status === "unknown") return null;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colorClass} ${className}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
