"use client";

/**
 * Public Events Page
 * 
 * Lists all active events with filters and dynamic columns.
 */

import { useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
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
    <div className="min-h-screen bg-gray-50">
      {/* <Header /> */}

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-amber-500 via-orange-500 to-red-500">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white sm:text-5xl">
              Open Source Events
            </h1>
            <p className="mt-4 text-xl text-amber-100">
              Discover conferences, summits, hackathons, and workshops worldwide
            </p>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      {stats && (
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                <p className="text-sm text-gray-500">Total Events</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{stats.upcoming}</p>
                <p className="text-sm text-gray-500">Upcoming</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{stats.ongoing}</p>
                <p className="text-sm text-gray-500">Ongoing</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-400">{stats.past}</p>
                <p className="text-sm text-gray-500">Past</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Filters */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <EventsFilters
            filters={filters}
            onChange={updateFilters}
            onClear={clearFilters}
          />
        </div>
      </section>

      {/* Events Table */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Results count */}
          {pagination && (
            <p className="text-sm text-gray-500 mb-4">
              Showing {events.length} of {pagination.total} events
            </p>
          )}

          <EventsTable events={events} columns={columns} isLoading={isLoading} />

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-4">
              <Button
                variant="outline"
                disabled={pagination.page <= 1}
                onClick={() => goToPage(pagination.page - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="outline"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => goToPage(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          <p>
            Know of an event we should list?{" "}
            <a href="mailto:contact@oshub.dev" className="text-amber-600 hover:underline">
              Let us know
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
