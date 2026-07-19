"use client";

/**
 * Public Events Page
 * 
 * Lists all active events with filters and dynamic columns.
 */

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EventsTable, EventsFilters } from "@/components/events";
import { Button } from "@/components/ui/button";
import { EventTableColumn, DEFAULT_EVENT_TABLE_CONFIG } from "@/lib/types/events";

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

interface Stats {
  total: number;
  upcoming: number;
  ongoing: number;
  past: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function EventsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [events, setEvents] = useState<Event[]>([]);
  const [columns, setColumns] = useState<EventTableColumn[]>(DEFAULT_EVENT_TABLE_CONFIG.columns);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters from URL
  const filters = {
    search: searchParams.get("search") || "",
    eventType: searchParams.get("eventType") || "",
    format: searchParams.get("format") || "",
    country: searchParams.get("country") || "",
    continent: searchParams.get("continent") || "",
    pricingType: searchParams.get("pricingType") || "",
    status: searchParams.get("status") || "all",
  };
  const page = parseInt(searchParams.get("page") || "1");

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Build query params
      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", "20");
      if (filters.search) params.set("search", filters.search);
      if (filters.eventType) params.set("eventType", filters.eventType);
      if (filters.format) params.set("format", filters.format);
      if (filters.country) params.set("country", filters.country);
      if (filters.continent) params.set("continent", filters.continent);
      if (filters.pricingType) params.set("pricingType", filters.pricingType);
      if (filters.status && filters.status !== "all") params.set("status", filters.status);

      // Fetch events, stats, and column config in parallel
      const [eventsRes, statsRes, configRes] = await Promise.all([
        fetch(`/api/events?${params.toString()}`),
        fetch("/api/events/stats"),
        fetch("/api/events/table-config"),
      ]);

      if (eventsRes.ok) {
        const data = await eventsRes.json();
        setEvents(data.data || []);
        setPagination(data.pagination);
      }

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data.data);
      }

      if (configRes.ok) {
        const data = await configRes.json();
        if (data.data?.columns) {
          setColumns(data.data.columns);
        }
      }
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setIsLoading(false);
    }
  }, [page, filters.search, filters.eventType, filters.format, filters.country, filters.continent, filters.pricingType, filters.status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateFilters = (updates: Partial<typeof filters>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    params.set("page", "1");
    router.push(`/events?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("/events");
  };

  const goToPage = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    router.push(`/events?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Open Source Events</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conferences, summits, hackathons and workshops — with CFP &amp; registration deadlines.
        </p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard value={stats.total} label="Total events" />
          <StatCard value={stats.upcoming} label="Upcoming" className="text-sky-600 dark:text-sky-400" />
          <StatCard value={stats.ongoing} label="Ongoing" className="text-emerald-600 dark:text-emerald-400" />
          <StatCard value={stats.past} label="Past" className="text-muted-foreground" />
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 rounded-xl border bg-card p-3">
        <EventsFilters filters={filters} onChange={updateFilters} onClear={clearFilters} />
      </div>

      {/* Results count */}
      {pagination && (
        <p className="mb-4 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{pagination.total.toLocaleString()}</span> events
        </p>
      )}

      <EventsTable events={events} columns={columns} isLoading={isLoading} />

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" disabled={pagination.page <= 1} onClick={() => goToPage(pagination.page - 1)}>
            ← Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => goToPage(pagination.page + 1)}
          >
            Next →
          </Button>
        </div>
      )}
    </div>
  );
}

function StatCard({ value, label, className = "" }: { value: number; label: string; className?: string }) {
  return (
    <div className="rounded-xl border bg-card p-4 text-center">
      <p className={`text-2xl font-bold text-foreground ${className}`}>{value.toLocaleString()}</p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
