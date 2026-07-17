"use client";

/**
 * Event Status Badge Component
 * 
 * Displays the status of an event (upcoming, ongoing, past) based on dates.
 */

import { getEventStatus, getStatusColor } from "@/lib/types/events";

interface EventStatusBadgeProps {
  startDate: Date | string | null;
  endDate: Date | string | null;
  className?: string;
}

export function EventStatusBadge({ startDate, endDate, className = "" }: EventStatusBadgeProps) {
  const status = getEventStatus(startDate, endDate);
  const colorClass = getStatusColor(status);

  if (status === "unknown") return null;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colorClass} ${className}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}
