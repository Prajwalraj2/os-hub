# Open Source Events - Backend Implementation Plan

## Overview

This document outlines the complete backend implementation for the Open Source Events feature, including database schema, API routes, and types.

---

## Phase 1: Database Schema Changes

### File: `prisma/schema.prisma`

#### New Models to Add

```prisma
// ═══════════════════════════════════════════════════════════════════════════
// OPEN SOURCE EVENTS
// ═══════════════════════════════════════════════════════════════════════════
// Events like conferences, summits, hackathons, and workshops happening
// across the globe in the open source ecosystem.

model Event {
  id              String    @id @default(cuid())
  slug            String    @unique
  
  // ═══════════════════════════════════════════════════════════════
  // BASIC INFO
  // ═══════════════════════════════════════════════════════════════
  name            String               // "KubeCon North America 2024"
  tagline         String?              // Short catchy description
  description     String?   @db.Text   // Detailed description, markdown supported
  logo            String?              // Event logo URL
  bannerImage     String?              // Banner/hero image URL
  websiteUrl      String?              // Official event website
  
  // ═══════════════════════════════════════════════════════════════
  // TYPE & CATEGORY
  // ═══════════════════════════════════════════════════════════════
  eventType       String?              // "conference", "summit", "hackathon", "workshop"
  topics          String[]             // ["kubernetes", "cloud-native", "devops"]
  audienceLevel   String?              // "all", "beginner", "intermediate", "advanced"
  
  // ═══════════════════════════════════════════════════════════════
  // DATE & TIME
  // ═══════════════════════════════════════════════════════════════
  startDate       DateTime?
  endDate         DateTime?
  timezone        String?              // "America/Los_Angeles", "UTC", etc.
  
  // CFP & Registration Deadlines
  cfpDeadline           DateTime?
  cfpUrl                String?
  registrationDeadline  DateTime?
  earlyBirdDeadline     DateTime?
  
  // ═══════════════════════════════════════════════════════════════
  // LOCATION
  // ═══════════════════════════════════════════════════════════════
  format          String?              // "in-person", "virtual", "hybrid"
  venue           String?
  city            String?
  country         String?
  continent       String?              // "North America", "Europe", "Asia", etc.
  virtualPlatform String?              // "Hopin", "Zoom", "YouTube", etc.
  
  // ═══════════════════════════════════════════════════════════════
  // REGISTRATION & PRICING
  // ═══════════════════════════════════════════════════════════════
  registrationUrl String?
  pricingType     String?              // "free", "paid", "freemium"
  priceRange      String?              // "$0", "$100-500", "Free for students"
  
  // ═══════════════════════════════════════════════════════════════
  // ORGANIZER
  // ═══════════════════════════════════════════════════════════════
  organizerName   String?
  organizerLogo   String?
  organizerUrl    String?
  
  // ═══════════════════════════════════════════════════════════════
  // STATUS & VISIBILITY
  // ═══════════════════════════════════════════════════════════════
  isFeatured      Boolean   @default(false)
  isActive        Boolean   @default(true)
  
  // ═══════════════════════════════════════════════════════════════
  // TIMESTAMPS
  // ═══════════════════════════════════════════════════════════════
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  // ═══════════════════════════════════════════════════════════════
  // INDEXES
  // ═══════════════════════════════════════════════════════════════
  @@index([startDate])
  @@index([country])
  @@index([eventType])
  @@index([isActive, startDate])
  @@index([name])
}

// ═══════════════════════════════════════════════════════════════════════════
// SETTINGS (Generic key-value store for app configuration)
// ═══════════════════════════════════════════════════════════════════════════
// Used for storing various app settings like event table column configuration.

model Setting {
  id        String   @id @default(cuid())
  key       String   @unique    // "eventTableConfig", "siteSettings", etc.
  value     Json                // Flexible JSON storage
  updatedAt DateTime @updatedAt
}
```

---

## Phase 2: Types Definition

### New File: `lib/types/events.ts`

```typescript
// ═══════════════════════════════════════════════════════════════════════════
// EVENT TYPES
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
  startDate: Date | null;
  endDate: Date | null;
  timezone: string | null;
  cfpDeadline: Date | null;
  cfpUrl: string | null;
  registrationDeadline: Date | null;
  earlyBirdDeadline: Date | null;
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
  createdAt: Date;
  updatedAt: Date;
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
  startDate: Date | null;
  endDate: Date | null;
  format: string | null;
  city: string | null;
  country: string | null;
  continent: string | null;
  pricingType: string | null;
  organizerName: string | null;
  isFeatured: boolean;
}

// Event creation payload
export interface CreateEventPayload {
  name: string;
  slug: string;
  tagline?: string;
  description?: string;
  logo?: string;
  bannerImage?: string;
  websiteUrl?: string;
  eventType?: string;
  topics?: string[];
  audienceLevel?: string;
  startDate?: string | Date;
  endDate?: string | Date;
  timezone?: string;
  cfpDeadline?: string | Date;
  cfpUrl?: string;
  registrationDeadline?: string | Date;
  earlyBirdDeadline?: string | Date;
  format?: string;
  venue?: string;
  city?: string;
  country?: string;
  continent?: string;
  virtualPlatform?: string;
  registrationUrl?: string;
  pricingType?: string;
  priceRange?: string;
  organizerName?: string;
  organizerLogo?: string;
  organizerUrl?: string;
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
  field: string;           // Field name from Event model
  label: string;           // Display label
  visible: boolean;        // Whether column is visible
  width?: string;          // Optional width (e.g., "150px", "auto")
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
    { field: "organizerName", label: "Organizer", visible: false, width: "150px" },
    { field: "continent", label: "Continent", visible: false, width: "120px" },
    { field: "topics", label: "Topics", visible: false, width: "200px" },
    { field: "audienceLevel", label: "Audience", visible: false, width: "100px" },
    { field: "venue", label: "Venue", visible: false, width: "150px" },
    { field: "priceRange", label: "Price Range", visible: false, width: "120px" },
    { field: "cfpDeadline", label: "CFP Deadline", visible: false, width: "120px" },
    { field: "registrationDeadline", label: "Reg. Deadline", visible: false, width: "120px" },
  ],
};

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
export function getEventStatus(startDate: Date | null, endDate: Date | null): "upcoming" | "ongoing" | "past" | "unknown" {
  if (!startDate) return "unknown";
  
  const now = new Date();
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : start;
  
  if (now < start) return "upcoming";
  if (now > end) return "past";
  return "ongoing";
}

// Format date for display
export function formatEventDate(date: Date | null): string {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Format date range
export function formatEventDateRange(startDate: Date | null, endDate: Date | null): string {
  if (!startDate) return "TBD";
  
  const start = formatEventDate(startDate);
  if (!endDate) return start;
  
  const end = formatEventDate(endDate);
  if (start === end) return start;
  
  return `${start} - ${end}`;
}
```

---

## Phase 3: Admin API Routes

### Files to Create

```
app/api/admin/events/
├── route.ts                    # GET (list), POST (create)
├── [id]/
│   └── route.ts               # GET, PATCH, DELETE
└── settings/
    └── route.ts               # GET, PUT (table config)
```

### 3.1 `app/api/admin/events/route.ts`

**Endpoints:**
- `GET /api/admin/events` - List all events (admin view, includes inactive)
- `POST /api/admin/events` - Create new event

**GET Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `search` - Search in name, description
- `eventType` - Filter by type
- `isActive` - Filter by active status
- `sort` - Sort field (default: createdAt)
- `order` - Sort order (default: desc)

**POST Body:** `CreateEventPayload`

---

### 3.2 `app/api/admin/events/[id]/route.ts`

**Endpoints:**
- `GET /api/admin/events/[id]` - Get single event by ID
- `PATCH /api/admin/events/[id]` - Update event
- `DELETE /api/admin/events/[id]` - Delete event

---

### 3.3 `app/api/admin/events/settings/route.ts`

**Endpoints:**
- `GET /api/admin/events/settings` - Get table column configuration
- `PUT /api/admin/events/settings` - Update table column configuration

**PUT Body:**
```json
{
  "columns": [
    { "field": "name", "label": "Event Name", "visible": true },
    { "field": "country", "label": "Country", "visible": true },
    ...
  ]
}
```

---

## Phase 4: Public API Routes

### Files to Create

```
app/api/events/
├── route.ts                    # GET (list with filters)
├── [slug]/
│   └── route.ts               # GET (single event by slug)
├── stats/
│   └── route.ts               # GET (event statistics)
└── table-config/
    └── route.ts               # GET (visible columns only)
```

### 4.1 `app/api/events/route.ts`

**Endpoint:** `GET /api/events`

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `search` - Search in name, description
- `eventType` - Filter by type
- `format` - Filter by format
- `country` - Filter by country
- `continent` - Filter by continent
- `topic` - Filter by topic
- `pricingType` - Filter by pricing
- `status` - "upcoming", "ongoing", "past", "all" (default: "upcoming")
- `sort` - Sort field (default: startDate)
- `order` - Sort order (default: asc)

**Response:** Only returns active events (`isActive: true`)

---

### 4.2 `app/api/events/[slug]/route.ts`

**Endpoint:** `GET /api/events/[slug]`

Returns full event details for public view (only if active).

---

### 4.3 `app/api/events/stats/route.ts`

**Endpoint:** `GET /api/events/stats`

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 50,
    "upcoming": 30,
    "ongoing": 5,
    "past": 15,
    "byType": {
      "conference": 25,
      "summit": 10,
      "hackathon": 10,
      "workshop": 5
    },
    "byContinent": {
      "North America": 20,
      "Europe": 15,
      "Asia": 10,
      "Other": 5
    }
  }
}
```

---

### 4.4 `app/api/events/table-config/route.ts`

**Endpoint:** `GET /api/events/table-config`

Returns only visible columns (for public table rendering).

**Response:**
```json
{
  "success": true,
  "data": {
    "columns": [
      { "field": "name", "label": "Event Name", "width": "200px" },
      { "field": "description", "label": "Description", "width": "300px" },
      { "field": "country", "label": "Country", "width": "120px" },
      { "field": "websiteUrl", "label": "Website", "width": "100px" }
    ]
  }
}
```

---

## Summary: Files to Create/Modify

### Files to MODIFY

| File | Changes |
|------|---------|
| `prisma/schema.prisma` | Add `Event` and `Setting` models |

### Files to CREATE

| File | Purpose |
|------|---------|
| `lib/types/events.ts` | TypeScript types, constants, helpers |
| `app/api/admin/events/route.ts` | Admin: List & Create events |
| `app/api/admin/events/[id]/route.ts` | Admin: Get, Update, Delete event |
| `app/api/admin/events/settings/route.ts` | Admin: Table config CRUD |
| `app/api/events/route.ts` | Public: List events with filters |
| `app/api/events/[slug]/route.ts` | Public: Get event by slug |
| `app/api/events/stats/route.ts` | Public: Event statistics |
| `app/api/events/table-config/route.ts` | Public: Visible columns config |

---

## API Summary Table

### Admin APIs (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/events` | List all events |
| POST | `/api/admin/events` | Create event |
| GET | `/api/admin/events/[id]` | Get event by ID |
| PATCH | `/api/admin/events/[id]` | Update event |
| DELETE | `/api/admin/events/[id]` | Delete event |
| GET | `/api/admin/events/settings` | Get table config |
| PUT | `/api/admin/events/settings` | Update table config |

### Public APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List active events with filters |
| GET | `/api/events/[slug]` | Get event by slug |
| GET | `/api/events/stats` | Get event statistics |
| GET | `/api/events/table-config` | Get visible columns |

---

## Implementation Order

1. **Schema Changes** (`prisma/schema.prisma`)
   - Add Event model
   - Add Setting model
   - Run `npx prisma db push` and `npx prisma generate`

2. **Types** (`lib/types/events.ts`)
   - Create all types, interfaces, constants
   - Create helper functions

3. **Admin APIs**
   - `app/api/admin/events/route.ts` (list + create)
   - `app/api/admin/events/[id]/route.ts` (get + update + delete)
   - `app/api/admin/events/settings/route.ts` (config CRUD)

4. **Public APIs**
   - `app/api/events/route.ts` (list with filters)
   - `app/api/events/[slug]/route.ts` (detail)
   - `app/api/events/stats/route.ts` (statistics)
   - `app/api/events/table-config/route.ts` (visible columns)

---

## Next Steps After Backend

Once backend is complete:
1. Test all APIs with Postman
2. Proceed to Admin UI implementation
3. Then Public UI implementation
