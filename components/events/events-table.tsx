"use client";

/**
 * Events Table Component
 * 
 * Dynamic table that renders columns based on admin configuration.
 */

import { useRouter } from "next/navigation";
import { EventTableColumn, formatEventDate } from "@/lib/types/events";
import { EventStatusBadge } from "./event-status-badge";

interface Event {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  websiteUrl: string | null;
  eventType: string | null;
  topics: string[];
  audienceLevel: string | null;
  startDate: string | null;
  endDate: string | null;
  format: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  continent: string | null;
  pricingType: string | null;
  priceRange: string | null;
  organizerName: string | null;
  cfpDeadline: string | null;
  registrationDeadline: string | null;
  isFeatured: boolean;
}

interface EventsTableProps {
  events: Event[];
  columns: EventTableColumn[];
  isLoading?: boolean;
}

export function EventsTable({ events, columns, isLoading }: EventsTableProps) {
  const router = useRouter();
  const visibleColumns = columns.filter((col) => col.visible);

  const handleRowClick = (slug: string) => {
    router.push(`/events/${slug}`);
  };

  const renderCell = (event: Event, field: string) => {
    switch (field) {
      case "name":
        return (
          <div className="flex items-center gap-3">
            {event.logo ? (
              <img
                src={event.logo}
                alt=""
                className="h-10 w-10 rounded-lg object-contain bg-muted p-1"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
              </div>
            )}
            <div>
              <p className="font-medium text-foreground">{event.name}</p>
              <EventStatusBadge startDate={event.startDate} endDate={event.endDate} className="mt-1" />
            </div>
          </div>
        );

      case "description":
        return (
          <p className="text-sm text-muted-foreground line-clamp-2 max-w-xs">
            {event.description || event.tagline || "—"}
          </p>
        );

      case "websiteUrl":
        return event.websiteUrl ? (
          <a
            href={event.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-amber-600 hover:text-amber-700 dark:text-amber-400 text-sm font-medium"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
            </svg>
            Visit
          </a>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "startDate":
        return event.startDate ? (
          <span className="text-sm text-foreground">{formatEventDate(event.startDate)}</span>
        ) : (
          <span className="text-muted-foreground">TBD</span>
        );

      case "endDate":
        return event.endDate ? (
          <span className="text-sm text-foreground">{formatEventDate(event.endDate)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "eventType":
        return event.eventType ? (
          <span className="text-sm text-foreground capitalize">{event.eventType}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "format":
        return event.format ? (
          <span className="text-sm text-foreground">
            {event.format === "in-person" ? "In-Person" : event.format.charAt(0).toUpperCase() + event.format.slice(1)}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "pricingType":
        return event.pricingType ? (
          <span className="text-sm text-foreground capitalize">{event.pricingType}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "priceRange":
        return event.priceRange ? (
          <span className="text-sm text-foreground">{event.priceRange}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "topics":
        return event.topics && event.topics.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {event.topics.slice(0, 3).map((topic) => (
              <span
                key={topic}
                className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                {topic}
              </span>
            ))}
            {event.topics.length > 3 && (
              <span className="text-xs text-muted-foreground">+{event.topics.length - 3}</span>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "cfpDeadline":
        return event.cfpDeadline ? (
          <span className="text-sm text-foreground">{formatEventDate(event.cfpDeadline)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      case "registrationDeadline":
        return event.registrationDeadline ? (
          <span className="text-sm text-foreground">{formatEventDate(event.registrationDeadline)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );

      default:
        const value = event[field as keyof Event];
        return value ? (
          <span className="text-sm text-foreground">{String(value)}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-6 py-12 text-center text-muted-foreground">Loading events...</div>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-6 py-12 text-center text-muted-foreground">
          No events found matching your criteria.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted/50 border-b">
            <tr>
              {visibleColumns.map((col) => (
                <th
                  key={col.field}
                  className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                  style={{ minWidth: col.width }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {events.map((event) => (
              <tr
                key={event.id}
                onClick={() => handleRowClick(event.slug)}
                className="hover:bg-muted/50 cursor-pointer transition-colors"
              >
                {visibleColumns.map((col) => (
                  <td key={col.field} className="px-6 py-4">
                    {renderCell(event, col.field)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
