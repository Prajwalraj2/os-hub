"use client";

/**
 * Events Filters Component
 * 
 * Filter bar for the events list page.
 */

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EVENT_TYPES,
  EVENT_FORMATS,
  PRICING_TYPES,
  CONTINENTS,
} from "@/lib/types/events";

interface EventFilters {
  search: string;
  eventType: string;
  format: string;
  country: string;
  continent: string;
  pricingType: string;
  status: string;
}

interface EventsFiltersProps {
  filters: EventFilters;
  onChange: (filters: Partial<EventFilters>) => void;
  onClear: () => void;
}

export function EventsFilters({ filters, onChange, onClear }: EventsFiltersProps) {
  const hasFilters =
    filters.search ||
    filters.eventType ||
    filters.format ||
    filters.country ||
    filters.continent ||
    filters.pricingType ||
    (filters.status && filters.status !== "all");

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <Input
          placeholder="Search events..."
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          className="pl-10"
        />
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        <Select
          value={filters.eventType || "all"}
          onValueChange={(value) => onChange({ eventType: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[140px] bg-white">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {EVENT_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.format || "all"}
          onValueChange={(value) => onChange({ format: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[140px] bg-white">
            <SelectValue placeholder="Format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Formats</SelectItem>
            {EVENT_FORMATS.map((format) => (
              <SelectItem key={format} value={format}>
                {format === "in-person" ? "In-Person" : format.charAt(0).toUpperCase() + format.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.continent || "all"}
          onValueChange={(value) => onChange({ continent: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[160px] bg-white">
            <SelectValue placeholder="Continent" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Continents</SelectItem>
            {CONTINENTS.map((continent) => (
              <SelectItem key={continent} value={continent}>
                {continent}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.status || "all"}
          onValueChange={(value) => onChange({ status: value })}
        >
          <SelectTrigger className="w-[140px] bg-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Events</SelectItem>
            <SelectItem value="upcoming">Upcoming</SelectItem>
            <SelectItem value="ongoing">Ongoing</SelectItem>
            <SelectItem value="past">Past</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.pricingType || "all"}
          onValueChange={(value) => onChange({ pricingType: value === "all" ? "" : value })}
        >
          <SelectTrigger className="w-[130px] bg-white">
            <SelectValue placeholder="Pricing" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Pricing</SelectItem>
            {PRICING_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="text-gray-500">
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
