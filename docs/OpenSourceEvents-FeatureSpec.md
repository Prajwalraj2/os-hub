# Open Source Events - Feature Specification

## Overview

A new section in OS Hub to showcase **Open Source Events** happening across the globe - including conferences, summits, hackathons, and workshops. This helps the community discover and participate in major open source events worldwide.

---

## Scope

### Included
- **Large events only**: Conferences, Summits, Major Hackathons, Workshops
- **Global coverage**: Events from around the world
- **Admin-managed**: Events added/edited via admin panel only

### Excluded (for now)
- Local meetups
- User-submitted events
- User bookmarking/reminders
- Calendar integrations

---

## Key Features

### 1. Dynamic Column Visibility
Since we may not have all data for every event initially, the system supports:
- **All fields stored in database** (comprehensive schema)
- **Admin controls which columns are visible** in the public table
- **Admin can reorder columns** via drag & drop
- **Global settings** - same visibility applies to all events

### 2. Simple Table UI
- Clean, data-dense table view for browsing events
- Filters for narrowing down results
- Click row to view full event details

### 3. Filters
- Event Type (conference, summit, hackathon, workshop)
- Format (in-person, virtual, hybrid)
- Country/Continent
- Date Range (upcoming, this month, this year, past)
- Price (free, paid, all)
- Topics (multi-select)

---

## Data Model

### Event Table

```prisma
model Event {
  id              String    @id @default(cuid())
  slug            String    @unique
  
  // ═══════════════════════════════════════════════════════════════
  // BASIC INFO
  // ═══════════════════════════════════════════════════════════════
  name            String               // "KubeCon North America 2024"
  tagline         String?              // "The Cloud Native Computing Foundation's flagship conference"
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
  startDate       DateTime?            // Event start date
  endDate         DateTime?            // Event end date
  timezone        String?              // "America/Los_Angeles", "UTC", etc.
  
  // CFP & Registration Deadlines
  cfpDeadline           DateTime?      // Call for Papers deadline
  cfpUrl                String?        // CFP submission URL
  registrationDeadline  DateTime?      // Last day to register
  earlyBirdDeadline     DateTime?      // Early bird pricing deadline
  
  // ═══════════════════════════════════════════════════════════════
  // LOCATION
  // ═══════════════════════════════════════════════════════════════
  format          String?              // "in-person", "virtual", "hybrid"
  venue           String?              // "Salt Palace Convention Center"
  city            String?              // "Salt Lake City"
  country         String?              // "USA"
  continent       String?              // "North America"
  virtualPlatform String?              // "Hopin", "Zoom", "YouTube", etc.
  
  // ═══════════════════════════════════════════════════════════════
  // REGISTRATION & PRICING
  // ═══════════════════════════════════════════════════════════════
  registrationUrl String?              // Registration/ticket URL
  pricingType     String?              // "free", "paid", "freemium"
  priceRange      String?              // "$0", "$100-500", "Free for students"
  
  // ═══════════════════════════════════════════════════════════════
  // ORGANIZER
  // ═══════════════════════════════════════════════════════════════
  organizerName   String?              // "Cloud Native Computing Foundation"
  organizerLogo   String?              // Organizer logo URL
  organizerUrl    String?              // Organizer website
  
  // ═══════════════════════════════════════════════════════════════
  // STATUS & VISIBILITY
  // ═══════════════════════════════════════════════════════════════
  isFeatured      Boolean   @default(false)  // Highlight on homepage
  isActive        Boolean   @default(true)   // Show in public listings
  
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
}
```

### Setting Table (for column configuration)

```prisma
model Setting {
  id        String   @id @default(cuid())
  key       String   @unique    // "eventTableConfig"
  value     Json                // Column visibility & order config
  updatedAt DateTime @updatedAt
}
```

**Example `eventTableConfig` value:**
```json
{
  "columns": [
    { "field": "name", "label": "Event Name", "visible": true, "width": "auto" },
    { "field": "description", "label": "Description", "visible": true, "width": "300px" },
    { "field": "country", "label": "Country", "visible": true, "width": "120px" },
    { "field": "city", "label": "City", "visible": false, "width": "120px" },
    { "field": "websiteUrl", "label": "Website", "visible": true, "width": "100px" },
    { "field": "startDate", "label": "Start Date", "visible": false, "width": "120px" },
    { "field": "endDate", "label": "End Date", "visible": false, "width": "120px" },
    { "field": "eventType", "label": "Type", "visible": false, "width": "100px" },
    { "field": "format", "label": "Format", "visible": false, "width": "100px" },
    { "field": "pricingType", "label": "Pricing", "visible": false, "width": "80px" },
    { "field": "organizerName", "label": "Organizer", "visible": false, "width": "150px" }
  ]
}
```

---

## Available Fields Reference

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `name` | String | Event name (required) | "KubeCon NA 2024" |
| `tagline` | String? | Short catchy description | "The flagship cloud native conference" |
| `description` | Text? | Detailed description | Full markdown description |
| `logo` | String? | Event logo URL | https://... |
| `bannerImage` | String? | Banner image URL | https://... |
| `websiteUrl` | String? | Official website | https://kubecon.io |
| `eventType` | String? | Type of event | "conference", "summit", "hackathon", "workshop" |
| `topics` | String[] | Related topics/tags | ["kubernetes", "cloud-native"] |
| `audienceLevel` | String? | Target audience | "all", "beginner", "intermediate", "advanced" |
| `startDate` | DateTime? | Start date | 2024-11-12 |
| `endDate` | DateTime? | End date | 2024-11-15 |
| `timezone` | String? | Event timezone | "America/Los_Angeles" |
| `cfpDeadline` | DateTime? | CFP deadline | 2024-06-15 |
| `cfpUrl` | String? | CFP submission link | https://... |
| `registrationDeadline` | DateTime? | Registration deadline | 2024-11-01 |
| `earlyBirdDeadline` | DateTime? | Early bird deadline | 2024-08-01 |
| `format` | String? | Event format | "in-person", "virtual", "hybrid" |
| `venue` | String? | Venue name | "Salt Palace Convention Center" |
| `city` | String? | City | "Salt Lake City" |
| `country` | String? | Country | "USA" |
| `continent` | String? | Continent | "North America" |
| `virtualPlatform` | String? | Virtual platform | "Hopin", "Zoom" |
| `registrationUrl` | String? | Registration link | https://... |
| `pricingType` | String? | Pricing model | "free", "paid", "freemium" |
| `priceRange` | String? | Price info | "$0", "$100-500" |
| `organizerName` | String? | Organizer name | "CNCF" |
| `organizerLogo` | String? | Organizer logo | https://... |
| `organizerUrl` | String? | Organizer website | https://cncf.io |
| `isFeatured` | Boolean | Featured flag | true/false |
| `isActive` | Boolean | Active/visible | true/false |

---

## Pages & Routes

### Public Pages

| Route | Description |
|-------|-------------|
| `/events` | Main events page with table, filters, search |
| `/events/[slug]` | Event detail page (shows all available data for that event) |

### Admin Pages

| Route | Description |
|-------|-------------|
| `/admin/events` | Events dashboard with stats + list |
| `/admin/events/new` | Create new event form |
| `/admin/events/[id]` | Edit event form |
| `/admin/events/settings` | Configure table columns (visibility & order) |

---

## API Endpoints

### Public APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/events` | List events with filters & pagination |
| GET | `/api/events/[slug]` | Get single event by slug |
| GET | `/api/events/stats` | Get event statistics |
| GET | `/api/events/table-config` | Get visible columns config |

**GET /api/events Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20)
- `type` - Filter by event type
- `format` - Filter by format (in-person, virtual, hybrid)
- `country` - Filter by country
- `continent` - Filter by continent
- `topic` - Filter by topic
- `pricing` - Filter by pricing type
- `status` - "upcoming", "ongoing", "past", "all"
- `search` - Search in name, description
- `sort` - Sort field (startDate, name, country)
- `order` - Sort order (asc, desc)

### Admin APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/events` | List all events (admin view) |
| POST | `/api/admin/events` | Create event |
| GET | `/api/admin/events/[id]` | Get event by ID |
| PATCH | `/api/admin/events/[id]` | Update event |
| DELETE | `/api/admin/events/[id]` | Delete event |
| GET | `/api/admin/events/settings` | Get table config |
| PUT | `/api/admin/events/settings` | Update table config |

---

## UI Components

### Public Components

```
components/events/
├── event-table.tsx          # Main table component with dynamic columns
├── event-filters.tsx        # Filter sidebar/bar
├── event-row.tsx            # Table row component
├── event-detail-card.tsx    # Detail page sections
└── index.ts                 # Barrel exports
```

### Admin Components

```
components/admin/events/
├── event-form.tsx           # Create/Edit form
├── event-list.tsx           # Admin events list
├── column-settings.tsx      # Drag & drop column config
├── delete-button.tsx        # Delete with confirmation
└── index.ts                 # Barrel exports
```

---

## UI Design

### Public Events Page (`/events`)

```
┌─────────────────────────────────────────────────────────────────┐
│  🎪 Open Source Events                                          │
│  Discover conferences, summits, and hackathons worldwide        │
├─────────────────────────────────────────────────────────────────┤
│  [Filters Bar]                                                  │
│  Type: [All ▼]  Format: [All ▼]  Country: [All ▼]  [Search...] │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Event Name      │ Description      │ Country │ Website  │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │ KubeCon NA 2024 │ The flagship...  │ USA     │ 🔗 Link  │   │
│  │ FOSDEM 2025     │ Free and open... │ Belgium │ 🔗 Link  │   │
│  │ PyCon US 2024   │ The largest...   │ USA     │ 🔗 Link  │   │
│  │ ...             │ ...              │ ...     │ ...      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [← Previous]  Page 1 of 5  [Next →]                           │
└─────────────────────────────────────────────────────────────────┘
```

### Admin Column Settings Page (`/admin/events/settings`)

```
┌─────────────────────────────────────────────────────────────────┐
│  Table Column Settings                                          │
│  Configure which columns appear in the public events table      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Drag to reorder • Toggle to show/hide                         │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ ≡  ☑ Event Name      │ Always visible                   │   │
│  │ ≡  ☑ Description     │ Visible                          │   │
│  │ ≡  ☑ Country         │ Visible                          │   │
│  │ ≡  ☑ Website         │ Visible                          │   │
│  │ ≡  ☐ City            │ Hidden                           │   │
│  │ ≡  ☐ Start Date      │ Hidden                           │   │
│  │ ≡  ☐ End Date        │ Hidden                           │   │
│  │ ≡  ☐ Event Type      │ Hidden                           │   │
│  │ ≡  ☐ Format          │ Hidden                           │   │
│  │ ≡  ☐ Organizer       │ Hidden                           │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  [Save Changes]                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Implementation Phases

### Phase 1: Database
- [ ] Add `Event` model to Prisma schema
- [ ] Add `Setting` model to Prisma schema (if not exists)
- [ ] Run migration
- [ ] Create types file (`lib/types/events.ts`)

### Phase 2: Admin Backend
- [ ] Create admin events CRUD APIs
- [ ] Create settings API for column config
- [ ] Add default column config on first load

### Phase 3: Admin UI
- [ ] Add "Events" section to admin sidebar
- [ ] Create events list page
- [ ] Create event form (create/edit)
- [ ] Create column settings page with drag & drop

### Phase 4: Public Backend
- [ ] Create public events list API with filters
- [ ] Create public event detail API
- [ ] Create table config API (visible columns only)

### Phase 5: Public UI
- [ ] Add "Events" to main navigation
- [ ] Create events table page with dynamic columns
- [ ] Create filter components
- [ ] Create event detail page

### Phase 6: Polish
- [ ] Add loading states
- [ ] Add empty states
- [ ] Mobile responsiveness
- [ ] SEO metadata

---

## Current Data Available

As of initial implementation, we have data for these fields only:
- ✅ Event Name (`name`)
- ✅ Website Link (`websiteUrl`)
- ✅ Description (`description`)
- ✅ Location (`city` or `venue`)
- ✅ Country (`country`)

**Initial visible columns:** name, description, country, websiteUrl

All other fields will be stored but hidden until data is available.

---

## Future Enhancements (Out of Scope)

- User bookmarking/favorites
- Email reminders for events
- User-submitted events (with approval workflow)
- Calendar view
- iCal/Google Calendar integration
- Event series (recurring annual events)
- Speaker/talk information
- Integration with Programs (e.g., GSoC events)
