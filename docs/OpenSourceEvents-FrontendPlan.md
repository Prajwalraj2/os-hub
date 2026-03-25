# Open Source Events - Frontend Implementation Plan

> Complete frontend implementation plan for the Open Source Events feature.

---

## Table of Contents

1. [Overview](#overview)
2. [Files to Create](#files-to-create)
3. [Files to Modify](#files-to-modify)
4. [Page-by-Page Implementation](#page-by-page-implementation)
5. [Component Architecture](#component-architecture)
6. [Navigation Changes](#navigation-changes)
7. [Implementation Order](#implementation-order)

---

## Overview

### What We're Building

| Page | Route | Purpose |
|------|-------|---------|
| **Events List** | `/events` | Main events page with dynamic table, filters, search |
| **Event Detail** | `/events/[slug]` | Full event details page |
| **Admin Dashboard** | `/admin/events` | Stats overview + quick links |
| **Admin Events List** | `/admin/events/list` | Manage all events (CRUD) |
| **Admin Create Event** | `/admin/events/new` | Create new event form |
| **Admin Edit Event** | `/admin/events/[id]` | Edit event form |
| **Admin Column Settings** | `/admin/events/settings` | Configure table columns (visibility & order) |

### Design Principles

Following existing patterns from `/explore` and `/alternatives`:
- **Hero sections** with gradient backgrounds
- **URL-based state** for filters and pagination
- **Table-based layout** for data-dense display
- **Dynamic columns** based on admin configuration
- **Responsive design** (mobile-first)
- **Skeleton loading states**

### Key Differentiator: Dynamic Columns

Unlike other sections, the Events table has **admin-configurable columns**:
- Admin can show/hide columns
- Admin can reorder columns via drag & drop
- Changes apply globally to the public table
- Stored in `Setting` model with key `eventTableConfig`

---

## Files to Create

### Public Pages (2 files)

```
app/
├── events/
│   ├── page.tsx                           # Events list with table
│   └── [slug]/
│       └── page.tsx                       # Event detail page
```

### Public Components (6 files)

```
components/
├── events/
│   ├── index.ts                           # Barrel export
│   ├── events-table.tsx                   # Dynamic column table
│   ├── events-filters.tsx                 # Filter bar component
│   ├── event-row.tsx                      # Table row component
│   ├── event-detail-sections.tsx          # Detail page sections
│   └── event-status-badge.tsx             # Status badge (upcoming/ongoing/past)
```

### Admin Pages (5 files)

```
app/
├── (admin)/
│   └── admin/
│       └── events/
│           ├── page.tsx                   # Admin dashboard
│           ├── list/
│           │   └── page.tsx               # Events list (CRUD)
│           ├── new/
│           │   └── page.tsx               # Create event
│           ├── [id]/
│           │   └── page.tsx               # Edit event
│           └── settings/
│               └── page.tsx               # Column configuration
```

### Admin Components (4 files)

```
components/
├── admin/
│   └── events/
│       ├── index.ts                       # Barrel export
│       ├── event-form.tsx                 # Create/Edit form
│       ├── column-settings.tsx            # Drag & drop column config
│       └── delete-button.tsx              # Delete with confirmation
```

### Total New Files: ~17 files

---

## Files to Modify

### 1. `components/header.tsx`

**Change:** Add "Events" link to main navigation

```tsx
// Current navigation
<nav className="hidden md:flex items-center gap-6">
  <Link href="/explore">Explore</Link>
  <Link href="/programs">Programs</Link>
  <Link href="/alternatives">Alternatives</Link>
</nav>

// Updated navigation
<nav className="hidden md:flex items-center gap-6">
  <Link href="/explore">Explore</Link>
  <Link href="/programs">Programs</Link>
  <Link href="/alternatives">Alternatives</Link>
  <Link href="/events">Events</Link>  {/* NEW */}
</nav>
```

### 2. `components/admin/admin-sidebar.tsx`

**Change:** Add "Events" section to admin sidebar

```tsx
// Add new section after Alternatives
const eventsNavItems = [
  { title: "Overview", href: "/admin/events", icon: <CalendarIcon /> },
  { title: "All Events", href: "/admin/events/list", icon: <ListIcon /> },
  { title: "Add Event", href: "/admin/events/new", icon: <PlusIcon /> },
  { title: "Column Settings", href: "/admin/events/settings", icon: <SettingsIcon /> },
];
```

---

## Page-by-Page Implementation

### Page 1: Events List (`/events`)

**Route:** `app/events/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  HERO SECTION (Orange/Amber gradient)                                    │
│  ─────────────────────────────────────────────────────────────────────  │
│  🎪 Open Source Events                                                   │
│  Discover conferences, summits, hackathons, and workshops worldwide     │
│                                                                         │
│  [🔍 Search events...                                              ]    │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  STATS BAR                                                              │
│  ─────────────────────────────────────────────────────────────────────  │
│  [25 Total Events] [15 Upcoming] [2 Ongoing] [8 Past]                   │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  FILTERS BAR                                                            │
│  ─────────────────────────────────────────────────────────────────────  │
│  Type: [All ▼]  Format: [All ▼]  Country: [All ▼]  Status: [Upcoming ▼]│
│                                                                         │
│  Pricing: [All ▼]  Continent: [All ▼]           [Clear Filters]        │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  EVENTS TABLE (Dynamic columns based on admin config)                   │
│  ─────────────────────────────────────────────────────────────────────  │
│  Showing 25 events                                       Sort: [Date ▼] │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐ │
│  │ Event Name        │ Description           │ Country │ Website     │ │
│  ├───────────────────────────────────────────────────────────────────┤ │
│  │ 🎪 KubeCon NA     │ The flagship cloud... │ 🇺🇸 USA  │ 🔗 Visit   │ │
│  │    2024           │                       │         │             │ │
│  │    [Upcoming]     │                       │         │             │ │
│  ├───────────────────────────────────────────────────────────────────┤ │
│  │ 🎪 FOSDEM 2025    │ Free and open source..│ 🇧🇪 Belgium│ 🔗 Visit │ │
│  │    [Upcoming]     │                       │         │             │ │
│  ├───────────────────────────────────────────────────────────────────┤ │
│  │ 🎪 PyCon US 2024  │ The largest annual... │ 🇺🇸 USA  │ 🔗 Visit   │ │
│  │    [Past]         │                       │         │             │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  [← Previous]  Page 1 of 3  [Next →]                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/events/stats` - Statistics for stats bar
- `GET /api/events/table-config` - Visible columns configuration
- `GET /api/events?page=X&limit=20&...filters` - Events list with filters

**Key Features:**
- Dynamic columns from admin config
- Clickable rows → navigate to `/events/[slug]`
- Status badges (Upcoming/Ongoing/Past)
- External website links open in new tab
- URL-based filter state for shareability

**Key Components:**
- `EventsTable` - Main table with dynamic columns
- `EventsFilters` - Filter bar with dropdowns
- `EventRow` - Individual row with status badge
- `EventStatusBadge` - Colored status indicator

---

### Page 2: Event Detail (`/events/[slug]`)

**Route:** `app/events/[slug]/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  BREADCRUMB                                                             │
│  ─────────────────────────────────────────────────────────────────────  │
│  ← Back to Events                                                       │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  HERO CARD                                                              │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  [EVENT LOGO]  KubeCon + CloudNativeCon North America 2024             │
│                                                                         │
│               The Cloud Native Computing Foundation's flagship          │
│               conference for cloud native technologies                  │
│                                                                         │
│               [Upcoming] [Conference] [In-Person]                       │
│                                                                         │
│  [🌐 Visit Website] [📝 Register] [📋 Submit Talk (CFP)]               │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────┐ ┌──────────────────────────────────┐
│  📋 ABOUT                          │ │  ⚡ QUICK INFO                   │
│  ──────────────────────────────────│ │  ────────────────────────────────│
│                                    │ │                                  │
│  KubeCon + CloudNativeCon gathers │ │  📅 Dates                        │
│  adopters and technologists from  │ │     Nov 12-15, 2024              │
│  leading open source and cloud    │ │                                  │
│  native communities.              │ │  📍 Location                     │
│                                    │ │     Salt Lake City, USA          │
│  Join thousands of attendees for  │ │     Salt Palace Convention Center│
│  keynotes, breakout sessions,     │ │                                  │
│  and networking opportunities.    │ │  🎫 Pricing                      │
│                                    │ │     Paid ($999-$2199)            │
│                                    │ │                                  │
│                                    │ │  👥 Audience                     │
│                                    │ │     All Levels                   │
│                                    │ │                                  │
│                                    │ │  🏢 Organizer                    │
│                                    │ │     CNCF                         │
│                                    │ │     [Visit Organizer →]          │
└────────────────────────────────────┘ └──────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  📅 IMPORTANT DATES                                                     │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐           │
│  │ CFP Deadline    │ │ Early Bird      │ │ Registration    │           │
│  │ Jun 9, 2024     │ │ Sep 13, 2024    │ │ Nov 11, 2024    │           │
│  │ [Submit Talk →] │ │ [Passed]        │ │ [Register →]    │           │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘           │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  🏷️ TOPICS                                                              │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  [Kubernetes] [Cloud Native] [DevOps] [Containers] [Microservices]     │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/events/[slug]` - Full event details

**Key Sections:**
- Hero with logo, name, tagline, status badges, CTAs
- About section (description, markdown rendered)
- Quick Info sidebar (dates, location, pricing, organizer)
- Important Dates (CFP, early bird, registration deadlines)
- Topics tags

**Conditional Rendering:**
- Only show sections with available data
- Hide empty fields gracefully
- Show "TBD" for missing dates

---

### Page 3: Admin Dashboard (`/admin/events`)

**Route:** `app/(admin)/admin/events/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  Events Dashboard                                                       │
│  Manage open source events                                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │ 25           │ │ 15           │ │ 2            │ │ 8            │   │
│  │ Total Events │ │ Upcoming     │ │ Ongoing      │ │ Past         │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  Quick Actions                                                          │
│                                                                         │
│  [+ Add New Event]  [📋 View All Events]  [⚙️ Column Settings]         │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  Recent Events                                                          │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐ │
│  │ Event Name          │ Type       │ Date         │ Status │ Actions│ │
│  ├───────────────────────────────────────────────────────────────────┤ │
│  │ KubeCon NA 2024     │ Conference │ Nov 12, 2024 │ Active │ [Edit] │ │
│  │ FOSDEM 2025         │ Conference │ Feb 1, 2025  │ Active │ [Edit] │ │
│  │ PyCon US 2024       │ Conference │ May 15, 2024 │ Active │ [Edit] │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  [View All Events →]                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/admin/events?limit=5&sortBy=createdAt&sortOrder=desc` - Recent events
- `GET /api/events/stats` - Statistics

---

### Page 4: Admin Events List (`/admin/events/list`)

**Route:** `app/(admin)/admin/events/list/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  All Events                                            [+ Add Event]    │
├─────────────────────────────────────────────────────────────────────────┤
│  [Search events...]                                                     │
│                                                                         │
│  Status: [All ▼]  Type: [All ▼]  Active: [All ▼]                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐ │
│  │ □ │ Event Name      │ Type       │ Date       │ Active │ Actions  │ │
│  ├───────────────────────────────────────────────────────────────────┤ │
│  │ □ │ KubeCon NA 2024 │ Conference │ Nov 12-15  │ ✅     │ [⋮]      │ │
│  │ □ │ FOSDEM 2025     │ Conference │ Feb 1-2    │ ✅     │ [⋮]      │ │
│  │ □ │ PyCon US 2024   │ Conference │ May 15-23  │ ✅     │ [⋮]      │ │
│  │ □ │ Open Source Hack│ Hackathon  │ Jun 15-17  │ ❌     │ [⋮]      │ │
│  └───────────────────────────────────────────────────────────────────┘ │
│                                                                         │
│  [← Previous]  Page 1 of 3  [Next →]                                    │
└─────────────────────────────────────────────────────────────────────────┘

Actions Menu [⋮]:
├── Edit
├── View on Site
├── Toggle Active
└── Delete
```

**Data Fetching:**
- `GET /api/admin/events?page=X&limit=20&...filters` - Events list

---

### Page 5: Admin Create/Edit Event (`/admin/events/new` & `/admin/events/[id]`)

**Route:** `app/(admin)/admin/events/new/page.tsx` & `app/(admin)/admin/events/[id]/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  Create New Event  /  Edit Event                                        │
│  ← Back to Events                                                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  BASIC INFORMATION                                               │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  Event Name *                                                    │   │
│  │  [KubeCon North America 2024                               ]     │   │
│  │                                                                  │   │
│  │  Slug *                                                          │   │
│  │  [kubecon-na-2024                                          ]     │   │
│  │                                                                  │   │
│  │  Tagline                                                         │   │
│  │  [The Cloud Native Computing Foundation's flagship...      ]     │   │
│  │                                                                  │   │
│  │  Description                                                     │   │
│  │  ┌───────────────────────────────────────────────────────────┐  │   │
│  │  │ KubeCon + CloudNativeCon gathers adopters and            │  │   │
│  │  │ technologists from leading open source communities...    │  │   │
│  │  └───────────────────────────────────────────────────────────┘  │   │
│  │                                                                  │   │
│  │  Logo URL                                                        │   │
│  │  [https://example.com/logo.png                             ]     │   │
│  │                                                                  │   │
│  │  Website URL                                                     │   │
│  │  [https://events.linuxfoundation.org/kubecon...            ]     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  TYPE & CATEGORY                                                 │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  Event Type                        Audience Level                │   │
│  │  [Conference ▼]                    [All Levels ▼]                │   │
│  │                                                                  │   │
│  │  Topics (comma-separated)                                        │   │
│  │  [kubernetes, cloud-native, devops, containers             ]     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  DATE & TIME                                                     │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  Start Date                        End Date                      │   │
│  │  [📅 2024-11-12]                   [📅 2024-11-15]               │   │
│  │                                                                  │   │
│  │  Timezone                                                        │   │
│  │  [America/Denver ▼]                                              │   │
│  │                                                                  │   │
│  │  CFP Deadline                      CFP URL                       │   │
│  │  [📅 2024-06-09]                   [https://...cfp         ]     │   │
│  │                                                                  │   │
│  │  Registration Deadline             Early Bird Deadline           │   │
│  │  [📅 2024-11-11]                   [📅 2024-09-13]               │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  LOCATION                                                        │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  Format                                                          │   │
│  │  [In-Person ▼]                                                   │   │
│  │                                                                  │   │
│  │  Venue                                                           │   │
│  │  [Salt Palace Convention Center                            ]     │   │
│  │                                                                  │   │
│  │  City                              Country                       │   │
│  │  [Salt Lake City                ]  [USA ▼]                       │   │
│  │                                                                  │   │
│  │  Continent                         Virtual Platform              │   │
│  │  [North America ▼]                 [                       ]     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  REGISTRATION & PRICING                                          │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  Registration URL                                                │   │
│  │  [https://events.linuxfoundation.org/.../register          ]     │   │
│  │                                                                  │   │
│  │  Pricing Type                      Price Range                   │   │
│  │  [Paid ▼]                          [$999-$2199             ]     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  ORGANIZER                                                       │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  Organizer Name                                                  │   │
│  │  [Cloud Native Computing Foundation                        ]     │   │
│  │                                                                  │   │
│  │  Organizer Logo URL                Organizer Website             │   │
│  │  [https://cncf.io/logo.svg    ]    [https://cncf.io        ]     │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  VISIBILITY                                                      │   │
│  │  ─────────────────────────────────────────────────────────────  │   │
│  │                                                                  │   │
│  │  ☑ Active (visible on public site)                              │   │
│  │  ☐ Featured (highlighted on homepage)                           │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  [Cancel]                                              [Save Event]     │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching (Edit mode):**
- `GET /api/admin/events/[id]` - Event details

**Form Submission:**
- `POST /api/admin/events` (Create)
- `PUT /api/admin/events/[id]` (Update)

---

### Page 6: Admin Column Settings (`/admin/events/settings`)

**Route:** `app/(admin)/admin/events/settings/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  Table Column Settings                                                  │
│  Configure which columns appear in the public events table              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Drag to reorder • Toggle to show/hide                                 │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ ≡  ☑ Event Name         │ Primary identifier (always visible)   │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☑ Description        │ Event description text                │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☑ Country            │ Event country                         │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☑ Website            │ Link to event website                 │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ City               │ Event city                            │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Start Date         │ Event start date                      │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ End Date           │ Event end date                        │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Event Type         │ Conference, Summit, etc.              │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Format             │ In-person, Virtual, Hybrid            │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Pricing            │ Free, Paid, Freemium                  │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Price Range        │ Price information                     │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Organizer          │ Event organizer name                  │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Continent          │ Geographic region                     │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Topics             │ Event topics/tags                     │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Audience           │ Target audience level                 │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Venue              │ Venue name                            │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ CFP Deadline       │ Call for Papers deadline              │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ ≡  ☐ Reg. Deadline      │ Registration deadline                 │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Preview:                                                               │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ Event Name      │ Description      │ Country │ Website          │   │
│  ├─────────────────────────────────────────────────────────────────┤   │
│  │ Sample Event    │ Sample desc...   │ USA     │ 🔗 Link          │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  [Reset to Default]                                    [Save Changes]   │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/admin/events/settings` - Current column configuration

**Form Submission:**
- `PUT /api/admin/events/settings` - Save column configuration

**Key Features:**
- Drag & drop reordering (using `@dnd-kit/core` or similar)
- Toggle visibility with checkboxes
- Live preview of table
- Reset to default button

---

## Component Architecture

### Component Hierarchy

```
components/events/
├── index.ts                    # Barrel exports
│
├── events-table.tsx            # Main table with dynamic columns
│   ├── Props: { events, columns, onRowClick }
│   └── Renders columns based on config
│
├── events-filters.tsx          # Filter bar
│   ├── Props: { filters, onChange }
│   └── Dropdowns for type, format, country, etc.
│
├── event-row.tsx               # Table row
│   ├── Props: { event, columns }
│   └── Renders cells based on column config
│
├── event-status-badge.tsx      # Status indicator
│   ├── Props: { startDate, endDate }
│   └── Returns "Upcoming", "Ongoing", or "Past"
│
└── event-detail-sections.tsx   # Detail page sections
    ├── HeroSection
    ├── AboutSection
    ├── QuickInfoSection
    ├── ImportantDatesSection
    └── TopicsSection

components/admin/events/
├── index.ts                    # Barrel exports
│
├── event-form.tsx              # Create/Edit form
│   ├── Props: { event?, mode: "create" | "edit" }
│   └── All fields with validation
│
├── column-settings.tsx         # Drag & drop column config
│   ├── Props: { config, onSave }
│   └── Uses @dnd-kit for drag & drop
│
└── delete-button.tsx           # Delete with confirmation
    ├── Props: { eventId, eventName, onDelete }
    └── Uses AlertDialog for confirmation
```

### Component Details

#### `EventsTable` (Most Important)

```tsx
interface EventsTableProps {
  events: EventListItem[];
  columns: EventTableColumn[];
  isLoading?: boolean;
  onRowClick?: (slug: string) => void;
}

// Renders table with only visible columns in configured order
export function EventsTable({ events, columns, isLoading, onRowClick }: EventsTableProps) {
  const visibleColumns = columns.filter(col => col.visible);
  
  return (
    <table>
      <thead>
        <tr>
          {visibleColumns.map(col => (
            <th key={col.field} style={{ width: col.width }}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {events.map(event => (
          <EventRow 
            key={event.id} 
            event={event} 
            columns={visibleColumns}
            onClick={() => onRowClick?.(event.slug)}
          />
        ))}
      </tbody>
    </table>
  );
}
```

#### `EventRow`

```tsx
interface EventRowProps {
  event: EventListItem;
  columns: EventTableColumn[];
  onClick?: () => void;
}

// Renders cell content based on field type
function renderCell(event: EventListItem, field: string) {
  switch (field) {
    case "name":
      return (
        <div>
          <span className="font-medium">{event.name}</span>
          <EventStatusBadge startDate={event.startDate} endDate={event.endDate} />
        </div>
      );
    case "websiteUrl":
      return event.websiteUrl ? (
        <a href={event.websiteUrl} target="_blank" rel="noopener noreferrer">
          🔗 Visit
        </a>
      ) : null;
    case "startDate":
    case "endDate":
      return formatEventDate(event[field]);
    case "topics":
      return event.topics?.slice(0, 3).join(", ");
    default:
      return event[field as keyof EventListItem];
  }
}
```

#### `ColumnSettings` (Drag & Drop)

```tsx
interface ColumnSettingsProps {
  config: EventTableConfig;
  onSave: (config: EventTableConfig) => Promise<void>;
}

// Uses @dnd-kit for drag & drop reordering
export function ColumnSettings({ config, onSave }: ColumnSettingsProps) {
  const [columns, setColumns] = useState(config.columns);
  
  const handleDragEnd = (event: DragEndEvent) => {
    // Reorder columns array
  };
  
  const toggleVisibility = (field: string) => {
    // Toggle column.visible
  };
  
  return (
    <DndContext onDragEnd={handleDragEnd}>
      <SortableContext items={columns.map(c => c.field)}>
        {columns.map(column => (
          <SortableColumn 
            key={column.field}
            column={column}
            onToggle={() => toggleVisibility(column.field)}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
}
```

---

## Navigation Changes

### Global Header (`header.tsx`)

**Before:**
```
[Logo] [Explore] [Programs] [Alternatives] ... [Auth]
```

**After:**
```
[Logo] [Explore] [Programs] [Alternatives] [Events] ... [Auth]
```

### Admin Sidebar (`admin-sidebar.tsx`)

**Add new section after Alternatives:**
```
📊 Dashboard
📁 Projects
📋 Programs
👥 Users
🔄 Sync
─────────────
🔄 Alternatives
   ├── Overview
   ├── Categories
   ├── ...
─────────────
🎪 Events         ← NEW SECTION
   ├── Overview
   ├── All Events
   ├── Add Event
   └── Column Settings
```

---

## Implementation Order

### Phase 1: Foundation (Navigation + Types)

| Order | Task | Files |
|-------|------|-------|
| 1.1 | Update header navigation | `components/header.tsx` |
| 1.2 | Update admin sidebar | `components/admin/admin-sidebar.tsx` |
| 1.3 | Review/update types | `lib/types/events.ts` (already done) |

### Phase 2: Admin Pages

| Order | Task | Files |
|-------|------|-------|
| 2.1 | Create admin dashboard | `app/(admin)/admin/events/page.tsx` |
| 2.2 | Create event form component | `components/admin/events/event-form.tsx` |
| 2.3 | Create admin events list | `app/(admin)/admin/events/list/page.tsx` |
| 2.4 | Create new event page | `app/(admin)/admin/events/new/page.tsx` |
| 2.5 | Create edit event page | `app/(admin)/admin/events/[id]/page.tsx` |
| 2.6 | Create delete button component | `components/admin/events/delete-button.tsx` |
| 2.7 | Create column settings component | `components/admin/events/column-settings.tsx` |
| 2.8 | Create column settings page | `app/(admin)/admin/events/settings/page.tsx` |
| 2.9 | Create admin barrel export | `components/admin/events/index.ts` |

### Phase 3: Public Pages

| Order | Task | Files |
|-------|------|-------|
| 3.1 | Create events table component | `components/events/events-table.tsx` |
| 3.2 | Create event row component | `components/events/event-row.tsx` |
| 3.3 | Create status badge component | `components/events/event-status-badge.tsx` |
| 3.4 | Create filters component | `components/events/events-filters.tsx` |
| 3.5 | Create public barrel export | `components/events/index.ts` |
| 3.6 | **Build Events List Page** | `app/events/page.tsx` |
| 3.7 | Create detail sections component | `components/events/event-detail-sections.tsx` |
| 3.8 | **Build Event Detail Page** | `app/events/[slug]/page.tsx` |

### Phase 4: Polish

| Order | Task |
|-------|------|
| 4.1 | Add loading skeletons to all pages |
| 4.2 | Add error states |
| 4.3 | Add empty states |
| 4.4 | Mobile responsiveness testing |
| 4.5 | SEO metadata |

---

## Color Scheme

Following the existing pattern of unique gradients per section:

| Section | Gradient |
|---------|----------|
| Explore | `from-slate-900 via-slate-800 to-slate-900` (Dark) |
| Programs | `from-blue-600 via-indigo-600 to-purple-700` (Blue/Purple) |
| Alternatives | `from-emerald-600 via-teal-600 to-cyan-700` (Green/Teal) |
| **Events** | `from-amber-500 via-orange-500 to-red-500` (Orange/Amber) |

This gives Events a warm, energetic look that stands out while maintaining the overall design language.

### Admin Section Color

For the admin sidebar Events section:
- Active state: `bg-amber-50 text-amber-700`
- Active icon: `text-amber-600`
- Active indicator: `bg-amber-600`

---

## Dependencies

### Required Packages

For drag & drop column settings:
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

### Existing Packages (Already Installed)
- `shadcn/ui` components (Table, Select, Button, etc.)
- `date-fns` for date formatting
- `lucide-react` for icons

---

## Summary

### Total New Files: ~17 files
- 2 public pages
- 6 public components
- 5 admin pages
- 4 admin components

### Files Modified: 2 files
- `components/header.tsx`
- `components/admin/admin-sidebar.tsx`

### Key Features
1. **Dynamic column table** - Admin controls which columns appear
2. **Drag & drop column ordering** - Admin can reorder columns
3. **Comprehensive filters** - Type, format, country, status, pricing
4. **Status badges** - Upcoming/Ongoing/Past based on dates
5. **Responsive design** - Works on mobile and desktop

---

*Document created: March 2026*
