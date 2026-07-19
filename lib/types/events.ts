// ═══════════════════════════════════════════════════════════════════════════
// OPEN SOURCE EVENTS - TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════

// Event type enum values
export const EVENT_TYPES = [
  "conference",
  "summit",
  "hackathon",
  "workshop",
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

// Event format enum values
export const EVENT_FORMATS = [
  "in-person",
  "virtual",
  "hybrid",
] as const;

export type EventFormat = (typeof EVENT_FORMATS)[number];

// Pricing type enum values
export const PRICING_TYPES = [
  "free",
  "paid",
  "freemium",
] as const;

export type PricingType = (typeof PRICING_TYPES)[number];

// Audience level enum values
export const AUDIENCE_LEVELS = [
  "all",
  "beginner",
  "intermediate",
  "advanced",
] as const;

export type AudienceLevel = (typeof AUDIENCE_LEVELS)[number];

// Continent enum values
export const CONTINENTS = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
] as const;

export type Continent = (typeof CONTINENTS)[number];

// Common topics for events
export const EVENT_TOPICS = [
  "ai-ml",
  "cloud-native",
  "containers",
  "databases",
  "devops",
  "frontend",
  "golang",
  "javascript",
  "kubernetes",
  "linux",
  "networking",
  "open-source",
  "python",
  "rust",
  "security",
  "serverless",
  "web",
] as const;

// Event status (computed from dates)
export const EVENT_STATUSES = [
  "upcoming",
  "ongoing",
  "past",
  "unknown",
] as const;

export type EventStatus = (typeof EVENT_STATUSES)[number];

// ═══════════════════════════════════════════════════════════════════════════
// EVENT INTERFACES
// ═══════════════════════════════════════════════════════════════════════════

// Full Event type (matches Prisma model)
export interface Event {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  bannerImage: string | null;
  websiteUrl: string | null;
  eventType: string | null;
  topics: string[];
  audienceLevel: string | null;
  startDate: Date | string | null;
  endDate: Date | string | null;
  timezone: string | null;
  cfpDeadline: Date | string | null;
  cfpUrl: string | null;
  registrationDeadline: Date | string | null;
  earlyBirdDeadline: Date | string | null;
  format: string | null;
  venue: string | null;
  city: string | null;
  country: string | null;
  continent: string | null;
  virtualPlatform: string | null;
  registrationUrl: string | null;
  pricingType: string | null;
  priceRange: string | null;
  organizerName: string | null;
  organizerLogo: string | null;
  organizerUrl: string | null;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// Event for list/table view
export interface EventListItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  websiteUrl: string | null;
  eventType: string | null;
  topics: string[];
  startDate: Date | string | null;
  endDate: Date | string | null;
  format: string | null;
  city: string | null;
  country: string | null;
  continent: string | null;
  pricingType: string | null;
  priceRange: string | null;
  organizerName: string | null;
  isFeatured: boolean;
  isActive: boolean;
}

// Event creation payload
export interface CreateEventPayload {
  name: string;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  logo?: string | null;
  bannerImage?: string | null;
  websiteUrl?: string | null;
  eventType?: string | null;
  topics?: string[];
  audienceLevel?: string | null;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  timezone?: string | null;
  cfpDeadline?: string | Date | null;
  cfpUrl?: string | null;
  registrationDeadline?: string | Date | null;
  earlyBirdDeadline?: string | Date | null;
  format?: string | null;
  venue?: string | null;
  city?: string | null;
  country?: string | null;
  continent?: string | null;
  virtualPlatform?: string | null;
  registrationUrl?: string | null;
  pricingType?: string | null;
  priceRange?: string | null;
  organizerName?: string | null;
  organizerLogo?: string | null;
  organizerUrl?: string | null;
  isFeatured?: boolean;
  isActive?: boolean;
}

// Event update payload (all fields optional)
export interface UpdateEventPayload extends Partial<CreateEventPayload> {}

// ═══════════════════════════════════════════════════════════════════════════
// TABLE CONFIGURATION TYPES
// ═══════════════════════════════════════════════════════════════════════════

// Column configuration for event table
export interface EventTableColumn {
  field: string;
  label: string;
  visible: boolean;
  width?: string;
}

// Full table configuration
export interface EventTableConfig {
  columns: EventTableColumn[];
}

// Default column configuration
export const DEFAULT_EVENT_TABLE_CONFIG: EventTableConfig = {
  columns: [
    { field: "name", label: "Event Name", visible: true, width: "200px" },
    { field: "description", label: "Description", visible: true, width: "300px" },
    { field: "country", label: "Country", visible: true, width: "120px" },
    { field: "websiteUrl", label: "Website", visible: true, width: "100px" },
    { field: "city", label: "City", visible: false, width: "120px" },
    { field: "startDate", label: "Start Date", visible: false, width: "120px" },
    { field: "endDate", label: "End Date", visible: false, width: "120px" },
    { field: "eventType", label: "Type", visible: false, width: "100px" },
    { field: "format", label: "Format", visible: false, width: "100px" },
    { field: "pricingType", label: "Pricing", visible: false, width: "80px" },
    { field: "priceRange", label: "Price Range", visible: false, width: "120px" },
    { field: "organizerName", label: "Organizer", visible: false, width: "150px" },
    { field: "continent", label: "Continent", visible: false, width: "120px" },
    { field: "topics", label: "Topics", visible: false, width: "200px" },
    { field: "audienceLevel", label: "Audience", visible: false, width: "100px" },
    { field: "venue", label: "Venue", visible: false, width: "150px" },
    { field: "cfpDeadline", label: "CFP Deadline", visible: false, width: "120px" },
    { field: "registrationDeadline", label: "Reg. Deadline", visible: false, width: "120px" },
  ],
};

// Setting key for event table config
export const EVENT_TABLE_CONFIG_KEY = "eventTableConfig";

// ═══════════════════════════════════════════════════════════════════════════
// API RESPONSE TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface EventsListResponse {
  success: boolean;
  data: EventListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface EventDetailResponse {
  success: boolean;
  data: Event;
}

export interface EventTableConfigResponse {
  success: boolean;
  data: EventTableConfig;
}

export interface EventStatsResponse {
  success: boolean;
  data: {
    total: number;
    upcoming: number;
    ongoing: number;
    past: number;
    byType: Record<string, number>;
    byContinent: Record<string, number>;
    byFormat: Record<string, number>;
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// FILTER TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface EventFilters {
  search?: string;
  eventType?: string;
  format?: string;
  country?: string;
  continent?: string;
  topic?: string;
  pricingType?: string;
  status?: "upcoming" | "ongoing" | "past" | "all";
  isFeatured?: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

// Get event status based on dates
export function getEventStatus(
  startDate: Date | string | null,
  endDate: Date | string | null
): EventStatus {
  if (!startDate) return "unknown";

  const now = new Date();
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : start;

  if (now < start) return "upcoming";
  if (now > end) return "past";
  return "ongoing";
}

// Format date for display
export function formatEventDate(date: Date | string | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Format date range
export function formatEventDateRange(
  startDate: Date | string | null,
  endDate: Date | string | null
): string {
  if (!startDate) return "TBD";

  const start = formatEventDate(startDate);
  if (!endDate) return start;

  const end = formatEventDate(endDate);
  if (start === end) return start;

  return `${start} - ${end}`;
}

// Get status badge color
export function getStatusColor(status: EventStatus): string {
  switch (status) {
    case "upcoming":
      return "bg-blue-100 text-blue-700";
    case "ongoing":
      return "bg-green-100 text-green-700";
    case "past":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-500";
  }
}

// Get event type label
export function getEventTypeLabel(type: string | null): string {
  if (!type) return "";
  return type.charAt(0).toUpperCase() + type.slice(1);
}

// Get format label
export function getFormatLabel(format: string | null): string {
  if (!format) return "";
  switch (format) {
    case "in-person":
      return "In-Person";
    case "virtual":
      return "Virtual";
    case "hybrid":
      return "Hybrid";
    default:
      return format;
  }
}
