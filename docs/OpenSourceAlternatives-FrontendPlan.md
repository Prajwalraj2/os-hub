# Open Source Alternatives - Frontend Implementation Plan

> Complete frontend implementation plan for the Open Source Alternatives feature.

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
| **Landing** | `/alternatives` | Main category cards, search, featured alternatives |
| **Category** | `/alternatives/[category]` | Domain chips + popular alternatives in category |
| **Domain** | `/alternatives/[category]/[domain]` | Tool category chips + alternatives list |
| **Tool Category** | `/alternatives/[category]/[domain]/[toolCategory]` | Filtered alternatives list |
| **Alternative Detail** | `/alternatives/[slug]` | Single alternative full details |
| **Proprietary Tool** | `/alternatives/replaces/[slug]` | "Find alternatives to X" page |
| **Search** | `/alternatives/search` | Search results page |

### Design Principles

Following existing patterns from `/explore` and `/programs`:
- **Hero sections** with gradient backgrounds and search
- **URL-based state** for filters and pagination
- **Card-based layouts** with hover effects
- **Horizontal chip filters** (sticky on scroll)
- **Responsive design** (mobile-first)
- **Skeleton loading states**

---

## Files to Create

### Public Pages (7 files)

```
app/
├── alternatives/
│   ├── page.tsx                           # Landing page
│   ├── [category]/
│   │   ├── page.tsx                       # Category page (domains list)
│   │   └── [domain]/
│   │       ├── page.tsx                   # Domain page (alternatives list)
│   │       └── [toolCategory]/
│   │           └── page.tsx               # Tool category page (filtered list)
│   ├── [slug]/
│   │   └── page.tsx                       # Alternative detail page
│   ├── replaces/
│   │   └── [slug]/
│   │       └── page.tsx                   # "Alternatives to X" page
│   └── search/
│       └── page.tsx                       # Search results page
```

### Components (8 files)

```
components/
├── alternatives/
│   ├── index.ts                           # Barrel export
│   ├── alternative-card.tsx               # Card for listing pages
│   ├── category-card.tsx                  # Main category card (landing)
│   ├── domain-chip.tsx                    # Horizontal domain chip
│   ├── tool-category-chip.tsx             # Horizontal tool category chip
│   ├── alternative-filters.tsx            # Filter sidebar/sheet
│   ├── proprietary-badge.tsx              # "Replaces X" badge
│   └── search-bar.tsx                     # Reusable search component
```

### Admin Pages (6 files)

```
app/
├── (admin)/
│   └── admin/
│       └── alternatives/
│           ├── page.tsx                   # Admin dashboard for alternatives
│           ├── categories/
│           │   ├── page.tsx               # Manage main categories
│           │   └── [id]/
│           │       └── page.tsx           # Edit category
│           ├── domains/
│           │   ├── page.tsx               # Manage domains
│           │   └── [id]/
│           │       └── page.tsx           # Edit domain
│           ├── tool-categories/
│           │   ├── page.tsx               # Manage tool categories
│           │   └── [id]/
│           │       └── page.tsx           # Edit tool category
│           ├── proprietary/
│           │   ├── page.tsx               # Manage proprietary tools
│           │   └── [id]/
│           │       └── page.tsx           # Edit proprietary tool
│           └── items/
│               ├── page.tsx               # Manage alternatives
│               ├── new/
│               │   └── page.tsx           # Create new alternative
│               └── [id]/
│                   └── page.tsx           # Edit alternative
```

### Total New Files: ~21 files

---

## Files to Modify

### 1. `components/header.tsx`

**Change:** Add "Alternatives" link to main navigation

```tsx
// Current navigation
<nav className="hidden md:flex items-center gap-6">
  <Link href="/explore">Explore</Link>
  <Link href="/programs">Programs</Link>
  <Link href="/trending">Trending</Link>  {/* Currently broken */}
</nav>

// Updated navigation
<nav className="hidden md:flex items-center gap-6">
  <Link href="/explore">Explore</Link>
  <Link href="/programs">Programs</Link>
  <Link href="/alternatives">Alternatives</Link>  {/* NEW */}
</nav>
```

### 2. `components/admin/admin-sidebar.tsx`

**Change:** Add "Alternatives" section to admin sidebar

```tsx
// Add new section after existing items
{
  label: "Alternatives",
  icon: "🔄",
  href: "/admin/alternatives",
  children: [
    { label: "Dashboard", href: "/admin/alternatives" },
    { label: "Categories", href: "/admin/alternatives/categories" },
    { label: "Domains", href: "/admin/alternatives/domains" },
    { label: "Tool Categories", href: "/admin/alternatives/tool-categories" },
    { label: "Proprietary Tools", href: "/admin/alternatives/proprietary" },
    { label: "Alternatives", href: "/admin/alternatives/items" },
  ]
}
```

### 3. `lib/types/alternatives.ts`

**Change:** Already exists with backend types. May need to add frontend-specific types:

```typescript
// Add sort options
export const ALTERNATIVES_SORT_OPTIONS = [
  { value: "stars", order: "desc", label: "Most Stars" },
  { value: "stars", order: "asc", label: "Least Stars" },
  { value: "name", order: "asc", label: "Name (A-Z)" },
  { value: "name", order: "desc", label: "Name (Z-A)" },
  { value: "updatedAt", order: "desc", label: "Recently Updated" },
];

// Add filter constants
export const PLATFORM_OPTIONS = [
  { value: "web", label: "Web" },
  { value: "desktop", label: "Desktop" },
  { value: "mobile", label: "Mobile" },
  { value: "self-hosted", label: "Self-hosted" },
  { value: "cloud", label: "Cloud" },
];

export const PRICING_OPTIONS = [
  { value: "free", label: "Free" },
  { value: "freemium", label: "Freemium" },
  { value: "open-core", label: "Open Core" },
  { value: "paid-support", label: "Paid Support" },
];
```

### 4. `app/(protected)/layout.tsx`

**Change:** Add "Alternatives" to the protected area sidebar quick links

```tsx
// In Quick Access section
<Link href="/alternatives">
  🔄 Alternatives
</Link>
```

---

## Page-by-Page Implementation

### Page 1: Landing Page (`/alternatives`)

**Route:** `app/alternatives/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  HERO SECTION (Green/Teal gradient)                                     │
│  ─────────────────────────────────────────────────────────────────────  │
│  🔄 Open Source Alternatives                                            │
│  Find open source replacements for your favorite tools                  │
│                                                                         │
│  [🔍 Search for a tool to replace... e.g., Figma, Slack, Notion    ]   │
│                                                                         │
│  Popular: [Notion] [Slack] [Figma] [Postman] [ChatGPT]                 │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  STATS BAR                                                              │
│  ─────────────────────────────────────────────────────────────────────  │
│  [156 Alternatives] [45 Categories] [89 Proprietary Tools Replaced]    │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  MAIN CATEGORIES GRID (3 columns)                                       │
│  ─────────────────────────────────────────────────────────────────────  │
│  Browse by field:                                                       │
│                                                                         │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐           │
│  │ 🖥️ TECH         │ │ 🎨 DESIGN       │ │ 🎬 VIDEO        │           │
│  │ Web, Mobile,    │ │ UI/UX, Graphic, │ │ Editing, VFX,   │           │
│  │ DevOps, AI/ML   │ │ 3D & Motion     │ │ Streaming       │           │
│  │ 156 tools →     │ │ 42 tools →      │ │ 38 tools →      │           │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘           │
│                                                                         │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐           │
│  │ 📈 MARKETING    │ │ 📝 PRODUCTIVITY │ │ 🏢 BUSINESS     │           │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘           │
│                                                                         │
│  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐           │
│  │ 🎓 EDUCATION    │ │ 🏠 PERSONAL     │ │ ☁️ SELF-HOSTING │           │
│  └─────────────────┘ └─────────────────┘ └─────────────────┘           │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  FEATURED ALTERNATIVES                                                  │
│  ─────────────────────────────────────────────────────────────────────  │
│  ⭐ Featured Alternatives                                               │
│                                                                         │
│  [Alternative Card] [Alternative Card] [Alternative Card] [Card]       │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/alternatives/categories` - All main categories with counts
- `GET /api/alternatives/stats` - Overall stats
- `GET /api/alternatives/featured?limit=8` - Featured alternatives

**Key Components:**
- `CategoryCard` - Main category card with icon, name, description, count
- `AlternativeCard` - Featured alternative cards
- `SearchBar` - Hero search with popular suggestions

---

### Page 2: Category Page (`/alternatives/[category]`)

**Route:** `app/alternatives/[category]/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  BREADCRUMB + HERO                                                      │
│  ─────────────────────────────────────────────────────────────────────  │
│  ← Back to Alternatives                                                 │
│                                                                         │
│  🖥️ Tech                                                                │
│  Open source tools for developers and tech professionals                │
│  156 alternatives across 8 domains                                      │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  DOMAIN CHIPS (Horizontal scrollable)                                   │
│  ─────────────────────────────────────────────────────────────────────  │
│  Choose your domain:                                                    │
│                                                                         │
│  [🌐 Web Dev (45)] [📱 Mobile (23)] [⚙️ DevOps (34)] [🤖 AI/ML (28)]    │
│  [🔒 Security (12)] [📊 Data Science (8)] [🎮 Game Dev (4)] [☁️ Cloud]  │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  POPULAR IN THIS CATEGORY                                               │
│  ─────────────────────────────────────────────────────────────────────  │
│  🔥 Popular in Tech                                                     │
│                                                                         │
│  [Alternative Card Grid - 6 items]                                      │
│                                                                         │
│  [View All Tech Alternatives →]                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/alternatives/categories/[slug]` - Category details with domains
- `GET /api/alternatives?mainCategory=[slug]&isFeatured=true&limit=6` - Featured in category

**Key Components:**
- `DomainChip` - Horizontal scrollable domain selector
- `AlternativeCard` - Popular alternatives grid

---

### Page 3: Domain Page (`/alternatives/[category]/[domain]`)

**Route:** `app/alternatives/[category]/[domain]/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  BREADCRUMB + HEADER                                                    │
│  ─────────────────────────────────────────────────────────────────────  │
│  ← Tech                                                                 │
│                                                                         │
│  🖥️ Tech → 🌐 Web Development                                          │
│  45 open source alternatives for web developers                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  TOOL CATEGORY CHIPS (if domain has tool categories)                    │
│  ─────────────────────────────────────────────────────────────────────  │
│  Filter by tool type:                                                   │
│                                                                         │
│  [All (45)] [💻 IDEs (8)] [🖥️ Terminals (5)] [🔌 API Tools (12)]        │
│  [🗄️ Databases (10)] [🚀 Hosting (6)] [📦 Package Mgmt (4)]             │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  FILTERS + RESULTS HEADER                                               │
│  ─────────────────────────────────────────────────────────────────────  │
│  45 alternatives found                              Sort: [Most Stars ▼]│
│                                                                         │
│  Filters: [Platform ▼] [License ▼] [Pricing ▼]     [Clear filters]     │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  ALTERNATIVES LIST                                                      │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ [Logo] Hoppscotch                              Replaces: Postman │   │
│  │        Open source API development ecosystem                    │   │
│  │        ⭐ 61k │ MIT License │ [Web] [Desktop] [Self-hosted]      │   │
│  │                                                                 │   │
│  │        [TypeScript] [Vue]                    [View] [12 GFI →]  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │ [Logo] Supabase                               Replaces: Firebase │   │
│  │        The open source Firebase alternative                     │   │
│  │        ⭐ 68k │ Apache 2.0 │ [Self-hosted] [Cloud]               │   │
│  │                                                                 │   │
│  │        [TypeScript] [PostgreSQL]             [View] [8 GFI →]   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  [Pagination: ← 1 2 3 ... 5 →]                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/alternatives/domains/[slug]` - Domain details with tool categories
- `GET /api/alternatives?domain=[slug]&page=X&limit=12&sort=stars&order=desc` - Alternatives list

**Key Components:**
- `ToolCategoryChip` - Horizontal tool category selector
- `AlternativeCard` - Full alternative card with all details
- `AlternativeFilters` - Filter dropdowns (platform, license, pricing)
- Pagination component (reuse from explore)

---

### Page 4: Alternative Detail (`/alternatives/[slug]`)

**Route:** `app/alternatives/[slug]/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  BREADCRUMB                                                             │
│  ─────────────────────────────────────────────────────────────────────  │
│  ← Tech → Web Development → API Tools                                   │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  HERO CARD                                                              │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  [LARGE LOGO]  Hoppscotch                                              │
│                                                                         │
│               Open source API development ecosystem                     │
│                                                                         │
│               Replaces: [Postman] [Insomnia]                           │
│                                                                         │
│               ⭐ 61,234  │  🍴 4,521  │  MIT License                    │
│                                                                         │
│  [🌐 Website] [📦 GitHub] [📖 Docs] [🎮 Demo] [🔖 Bookmark]            │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────┐ ┌──────────────────────────────────┐
│  📋 OVERVIEW                       │ │  ⚡ QUICK INFO                   │
│  ──────────────────────────────────│ │  ────────────────────────────────│
│                                    │ │                                  │
│  Hoppscotch is a lightweight,     │ │  Category: API Tools             │
│  web-based API development        │ │                                  │
│  suite. It's fast, free, and      │ │  Platforms:                      │
│  doesn't require installation.    │ │    ✅ Web                        │
│                                    │ │    ✅ Desktop                    │
│  **Features:**                     │ │    ✅ Self-hosted                │
│  • REST, GraphQL, WebSocket       │ │    ✅ Cloud                      │
│  • Collections & environments     │ │                                  │
│  • Team collaboration             │ │  Setup: Easy                     │
│  • Self-hostable                  │ │  Maturity: Stable                │
│                                    │ │  Pricing: Free                   │
│                                    │ │                                  │
│                                    │ │  Languages:                      │
│                                    │ │  [TypeScript] [Vue]              │
│                                    │ │                                  │
│                                    │ │  Deployment:                     │
│                                    │ │  [Docker] [Binary] [Cloud]       │
└────────────────────────────────────┘ └──────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  🎯 CONTRIBUTE TO THIS PROJECT                                          │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  This project has 12 good first issues!                                │
│                                                                         │
│  • Fix tooltip positioning in dark mode                    [Easy]      │
│  • Add keyboard shortcut for new request                   [Easy]      │
│  • Improve error messages for failed requests              [Medium]    │
│                                                                         │
│  [View All Issues →]  [View on Explore →]                              │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  🔄 SIMILAR ALTERNATIVES                                                │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  [Bruno Card] [HTTPie Card] [Thunder Client Card] [Insomnia Card]      │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/alternatives/[slug]` - Full alternative details with related

**Key Components:**
- Hero card with logo, stats, links
- Overview section (markdown rendered)
- Quick info sidebar
- Contribution section (if linked to Project)
- Related alternatives carousel

---

### Page 5: Proprietary Tool Page (`/alternatives/replaces/[slug]`)

**Route:** `app/alternatives/replaces/[slug]/page.tsx`

**Purpose:** "Find alternatives to Postman" page

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  HERO                                                                   │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  [Postman Logo]  Looking for Postman alternatives?                     │
│                                                                         │
│  Postman is an API platform for building and using APIs.               │
│  Here are 8 open source alternatives you can use instead.              │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  ALTERNATIVES LIST                                                      │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  8 open source alternatives to Postman           Sort: [Best Match ▼]  │
│                                                                         │
│  [Alternative Card - Hoppscotch - 95% match]                           │
│  [Alternative Card - Bruno - 90% match]                                │
│  [Alternative Card - HTTPie - 85% match]                               │
│  [Alternative Card - Insomnia - 80% match]                             │
│  ...                                                                    │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/alternatives/proprietary/[slug]` - Proprietary tool with alternatives

---

### Page 6: Search Results (`/alternatives/search`)

**Route:** `app/alternatives/search/page.tsx`

**Layout:**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  SEARCH HEADER                                                          │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  [🔍 postman                                                        ]   │
│                                                                         │
│  Found 12 results for "postman"                                        │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  PROPRIETARY TOOLS SECTION                                              │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  🏢 Proprietary Tools (1 result)                                       │
│                                                                         │
│  [Postman] - API platform for building and using APIs                  │
│             8 open source alternatives available                        │
│             [View Alternatives →]                                       │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│  ALTERNATIVES SECTION                                                   │
│  ─────────────────────────────────────────────────────────────────────  │
│                                                                         │
│  🔄 Open Source Alternatives (11 results)                              │
│                                                                         │
│  [Alternative Card Grid]                                                │
└─────────────────────────────────────────────────────────────────────────┘
```

**Data Fetching:**
- `GET /api/alternatives/search?q=postman` - Unified search

---

## Component Architecture

### Component Hierarchy

```
components/alternatives/
├── index.ts                    # Barrel exports
│
├── cards/
│   ├── category-card.tsx       # Main category card (landing page)
│   ├── alternative-card.tsx    # Alternative listing card
│   └── proprietary-card.tsx    # Proprietary tool card (search results)
│
├── chips/
│   ├── domain-chip.tsx         # Domain selector chip
│   ├── tool-category-chip.tsx  # Tool category selector chip
│   └── platform-badge.tsx      # Platform badge (Web, Desktop, etc.)
│
├── filters/
│   ├── alternative-filters.tsx # Filter dropdowns
│   └── sort-select.tsx         # Sort dropdown
│
├── search/
│   ├── search-bar.tsx          # Hero search bar
│   └── popular-searches.tsx    # Popular search suggestions
│
└── detail/
    ├── hero-card.tsx           # Alternative detail hero
    ├── quick-info.tsx          # Sidebar quick info
    ├── overview-section.tsx    # Description/features
    ├── contribute-section.tsx  # Good first issues
    └── related-section.tsx     # Similar alternatives
```

### Component Details

#### `AlternativeCard` (Most Important)

```tsx
interface AlternativeCardProps {
  alternative: {
    id: string;
    slug: string;
    name: string;
    tagline: string;
    logo?: string;
    stars?: number;
    license?: string;
    platforms: string[];
    languages: string[];
    replaces: { name: string; slug: string }[];
    isFeatured: boolean;
    // If linked to Project
    project?: {
      goodFirstIssueCount: number;
      hasGoodFirstIssues: boolean;
    };
  };
  variant?: "default" | "compact" | "featured";
}
```

**Visual Design:**
- Rounded corners (`rounded-2xl`)
- White background with subtle border
- Hover: lift effect (`hover:-translate-y-1`) + shadow
- Logo on left, content on right
- "Replaces: X" badge at top-right
- Stats row: stars, license
- Platform badges
- Language tags
- CTA buttons: View, Good First Issues count

#### `CategoryCard`

```tsx
interface CategoryCardProps {
  category: {
    slug: string;
    name: string;
    icon: string;
    description: string;
    _count: { alternatives: number };
    domains: { name: string }[];
  };
}
```

**Visual Design:**
- Large icon
- Category name
- Short description
- Domain names preview
- Alternative count
- Arrow indicator

---

## Navigation Changes

### Global Header (`header.tsx`)

**Before:**
```
[Logo] [Explore] [Programs] [Trending] ... [Auth]
```

**After:**
```
[Logo] [Explore] [Programs] [Alternatives] ... [Auth]
```

Remove "Trending" (broken), add "Alternatives".

### Protected Sidebar (`(protected)/layout.tsx`)

**Quick Access section - Add:**
```
🔄 Alternatives
```

### Admin Sidebar (`admin-sidebar.tsx`)

**Add new section:**
```
📊 Dashboard
📁 Projects
📋 Programs
👥 Users
🔄 Sync
─────────────
🔄 Alternatives  ← NEW SECTION
   ├── Dashboard
   ├── Categories
   ├── Domains
   ├── Tool Categories
   ├── Proprietary Tools
   └── Alternatives
```

---

## Implementation Order

### Phase 1: Foundation (Components + Landing)

| Order | Task | Files |
|-------|------|-------|
| 1.1 | Update header navigation | `components/header.tsx` |
| 1.2 | Add frontend types/constants | `lib/types/alternatives.ts` |
| 1.3 | Create `CategoryCard` component | `components/alternatives/category-card.tsx` |
| 1.4 | Create `AlternativeCard` component | `components/alternatives/alternative-card.tsx` |
| 1.5 | Create `SearchBar` component | `components/alternatives/search-bar.tsx` |
| 1.6 | Create barrel export | `components/alternatives/index.ts` |
| 1.7 | **Build Landing Page** | `app/alternatives/page.tsx` |

### Phase 2: Browse Pages

| Order | Task | Files |
|-------|------|-------|
| 2.1 | Create `DomainChip` component | `components/alternatives/domain-chip.tsx` |
| 2.2 | Create `ToolCategoryChip` component | `components/alternatives/tool-category-chip.tsx` |
| 2.3 | Create `AlternativeFilters` component | `components/alternatives/alternative-filters.tsx` |
| 2.4 | **Build Category Page** | `app/alternatives/[category]/page.tsx` |
| 2.5 | **Build Domain Page** | `app/alternatives/[category]/[domain]/page.tsx` |
| 2.6 | **Build Tool Category Page** | `app/alternatives/[category]/[domain]/[toolCategory]/page.tsx` |

### Phase 3: Detail Pages

| Order | Task | Files |
|-------|------|-------|
| 3.1 | Create detail page components | `components/alternatives/detail/*.tsx` |
| 3.2 | **Build Alternative Detail Page** | `app/alternatives/[slug]/page.tsx` |
| 3.3 | **Build Proprietary Tool Page** | `app/alternatives/replaces/[slug]/page.tsx` |
| 3.4 | **Build Search Results Page** | `app/alternatives/search/page.tsx` |

### Phase 4: Admin Pages

| Order | Task | Files |
|-------|------|-------|
| 4.1 | Update admin sidebar | `components/admin/admin-sidebar.tsx` |
| 4.2 | Build admin dashboard | `app/(admin)/admin/alternatives/page.tsx` |
| 4.3 | Build category management | `app/(admin)/admin/alternatives/categories/*.tsx` |
| 4.4 | Build domain management | `app/(admin)/admin/alternatives/domains/*.tsx` |
| 4.5 | Build tool category management | `app/(admin)/admin/alternatives/tool-categories/*.tsx` |
| 4.6 | Build proprietary tool management | `app/(admin)/admin/alternatives/proprietary/*.tsx` |
| 4.7 | Build alternative management | `app/(admin)/admin/alternatives/items/*.tsx` |

### Phase 5: Polish

| Order | Task |
|-------|------|
| 5.1 | Add loading skeletons to all pages |
| 5.2 | Add error states |
| 5.3 | Add empty states |
| 5.4 | Mobile responsiveness testing |
| 5.5 | SEO metadata |
| 5.6 | Performance optimization |

---

## Color Scheme

Following the existing pattern of unique gradients per section:

| Section | Gradient |
|---------|----------|
| Explore | `from-slate-900 via-slate-800 to-slate-900` (Dark) |
| Programs | `from-blue-600 via-indigo-600 to-purple-700` (Blue/Purple) |
| **Alternatives** | `from-emerald-600 via-teal-600 to-cyan-700` (Green/Teal) |

This gives Alternatives a fresh, distinct look while maintaining the overall design language.

---

## Summary

### Total New Files: ~27 files
- 7 public pages
- 8 components (+ subcomponents)
- 12 admin pages

### Files Modified: 4 files
- `components/header.tsx`
- `components/admin/admin-sidebar.tsx`
- `lib/types/alternatives.ts`
- `app/(protected)/layout.tsx`

### Estimated Implementation Time
- Phase 1 (Foundation): ~2-3 hours
- Phase 2 (Browse): ~3-4 hours
- Phase 3 (Detail): ~2-3 hours
- Phase 4 (Admin): ~4-5 hours
- Phase 5 (Polish): ~2-3 hours

---

*Document created: March 2026*
