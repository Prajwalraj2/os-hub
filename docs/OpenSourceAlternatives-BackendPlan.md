# Open Source Alternatives - Backend Implementation Plan

> Detailed backend implementation plan for the Open Source Alternatives feature.

---

## Table of Contents

1. [Current Backend Architecture](#current-backend-architecture)
2. [Files Overview](#files-overview)
3. [Database Schema Changes](#database-schema-changes)
4. [API Routes](#api-routes)
5. [Implementation Details](#implementation-details)
6. [Implementation Order](#implementation-order)

---

## Current Backend Architecture

### Patterns Used

| Pattern | Description |
|---------|-------------|
| **Response Format** | `{ success: true/false, data?: ..., error?: string, message?: string }` |
| **Pagination** | `{ page, limit, totalCount, totalPages, hasNextPage, hasPrevPage }` |
| **Admin Auth** | `requireAdmin()` returns `{ success, user }` or `{ success: false, error: NextResponse }` |
| **User Auth** | `auth()` from `@/lib/auth`, check `session?.user?.id` |
| **Error Handling** | Try-catch with `console.error` and 500 response |
| **Query Params** | `searchParams.get()` with validation |

### Existing Structure

```
app/api/
├── auth/[...nextauth]/     # Auth.js handlers
├── projects/               # Public project list
├── programs/               # Public program list
│   ├── route.ts           # GET list
│   ├── featured/          # GET featured
│   ├── categories/        # GET categories
│   └── [slug]/            # GET by slug
├── issues/                 # Public issues
├── user/                   # Authenticated user endpoints
│   ├── me/
│   ├── bookmarks/
│   └── ...
├── admin/                  # Admin-only endpoints
│   ├── programs/
│   ├── projects/
│   ├── users/
│   └── sync/
└── cron/                   # Cron job endpoints

lib/
├── auth.ts                 # NextAuth config
├── prisma.ts              # Prisma client
├── admin/auth.ts          # requireAdmin()
├── services/              # Business logic
└── types/                 # TypeScript types
```

---

## Files Overview

### Files to CREATE (New)

| File | Purpose |
|------|---------|
| **Prisma Schema** | |
| `prisma/schema.prisma` | Add 6 new models (modify existing) |
| **Types** | |
| `lib/types/alternative.ts` | TypeScript types for alternatives |
| **Public API Routes** | |
| `app/api/alternatives/route.ts` | GET - List main categories |
| `app/api/alternatives/search/route.ts` | GET - Global search |
| `app/api/alternatives/[mainCategory]/route.ts` | GET - List domains in category |
| `app/api/alternatives/[mainCategory]/[domain]/route.ts` | GET - List tools in domain |
| `app/api/alternatives/[mainCategory]/[domain]/[toolCategory]/route.ts` | GET - List tools in tool category |
| `app/api/alternatives/tool/[slug]/route.ts` | GET - Single tool detail |
| `app/api/alternatives/proprietary/route.ts` | GET - List proprietary tools (for search) |
| **Admin API Routes** | |
| `app/api/admin/alternatives/main-categories/route.ts` | GET, POST - Main categories |
| `app/api/admin/alternatives/main-categories/[id]/route.ts` | GET, PATCH, DELETE |
| `app/api/admin/alternatives/domains/route.ts` | GET, POST - Domains |
| `app/api/admin/alternatives/domains/[id]/route.ts` | GET, PATCH, DELETE |
| `app/api/admin/alternatives/tool-categories/route.ts` | GET, POST - Tool categories |
| `app/api/admin/alternatives/tool-categories/[id]/route.ts` | GET, PATCH, DELETE |
| `app/api/admin/alternatives/proprietary/route.ts` | GET, POST - Proprietary tools |
| `app/api/admin/alternatives/proprietary/[id]/route.ts` | GET, PATCH, DELETE |
| `app/api/admin/alternatives/route.ts` | GET, POST - Alternatives |
| `app/api/admin/alternatives/[id]/route.ts` | GET, PATCH, DELETE |
| `app/api/admin/alternatives/[id]/replaces/route.ts` | GET, POST, DELETE - Manage replaces |
| `app/api/admin/alternatives/stats/route.ts` | GET - Alternatives statistics |
| **Seed Script** | |
| `prisma/seed-alternatives.ts` | Seed initial data |

### Files to MODIFY (Existing)

| File | Changes |
|------|---------|
| `prisma/schema.prisma` | Add 6 new models, update Project model |
| `package.json` | Add seed script for alternatives |

---

## Database Schema Changes

### New Models to Add to `prisma/schema.prisma`

```prisma
// ═══════════════════════════════════════════════════════════════════════════
// OPEN SOURCE ALTERNATIVES
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// MAIN CATEGORY - Top level (Tech, Design, Video, etc.)
// ═══════════════════════════════════════════════════════════════════════════

model AlternativeMainCategory {
  id           String   @id @default(cuid())
  slug         String   @unique    // "tech", "design", "video"
  name         String               // "Tech", "Design", "Video & Audio"
  icon         String?              // "🖥️" or lucide icon name
  description  String?
  displayOrder Int      @default(100)
  
  // Relations
  domains      AlternativeDomain[]
  
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  @@index([displayOrder])
}

// ═══════════════════════════════════════════════════════════════════════════
// DOMAIN CATEGORY - Second level (Web Dev, DevOps, UI/UX, etc.)
// ═══════════════════════════════════════════════════════════════════════════

model AlternativeDomain {
  id             String   @id @default(cuid())
  slug           String   @unique    // "web-development", "devops"
  name           String               // "Web Development", "DevOps"
  icon           String?              // "🌐" or lucide icon name
  description    String?
  displayOrder   Int      @default(100)
  
  // Parent main category
  mainCategoryId String
  mainCategory   AlternativeMainCategory @relation(fields: [mainCategoryId], references: [id], onDelete: Cascade)
  
  // Relations
  toolCategories AlternativeToolCategory[]
  alternatives   Alternative[]
  
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  @@index([mainCategoryId])
  @@index([displayOrder])
}

// ═══════════════════════════════════════════════════════════════════════════
// TOOL CATEGORY - Third level, OPTIONAL (IDEs, Terminals, API Tools, etc.)
// ═══════════════════════════════════════════════════════════════════════════

model AlternativeToolCategory {
  id           String   @id @default(cuid())
  slug         String   @unique    // "ides-editors", "api-tools"
  name         String               // "IDEs & Editors", "API Tools"
  icon         String?              // "💻" or lucide icon name
  description  String?
  displayOrder Int      @default(100)
  
  // Parent domain
  domainId     String
  domain       AlternativeDomain @relation(fields: [domainId], references: [id], onDelete: Cascade)
  
  // Relations
  alternatives Alternative[]
  
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  @@index([domainId])
  @@index([displayOrder])
}

// ═══════════════════════════════════════════════════════════════════════════
// PROPRIETARY TOOL - The tools being replaced (Postman, Figma, Slack, etc.)
// ═══════════════════════════════════════════════════════════════════════════

model ProprietaryTool {
  id          String   @id @default(cuid())
  slug        String   @unique    // "postman", "figma", "slack"
  name        String               // "Postman", "Figma", "Slack"
  company     String?              // "Postman Inc", "Figma Inc", "Salesforce"
  logo        String?
  website     String?
  description String?
  
  // Relations - alternatives that replace this tool
  alternatives AlternativeReplaces[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@index([name])
}

// ═══════════════════════════════════════════════════════════════════════════
// ALTERNATIVE - The open source tool (Hoppscotch, Penpot, Mattermost, etc.)
// ═══════════════════════════════════════════════════════════════════════════

model Alternative {
  id          String   @id @default(cuid())
  slug        String   @unique    // "hoppscotch", "penpot", "mattermost"
  name        String               // "Hoppscotch", "Penpot", "Mattermost"
  tagline     String?              // "Open source API development ecosystem"
  description String?  @db.Text   // Longer description, markdown supported
  
  // Visuals
  logo        String?
  screenshots String[]             // Array of screenshot URLs
  
  // Links
  website     String?
  githubUrl   String?
  docsUrl     String?
  demoUrl     String?              // Live demo or playground
  
  // Link to our Project model (if synced from GitHub)
  projectId   String?  @unique
  project     Project? @relation(fields: [projectId], references: [id])
  
  // Categorization (required: domain, optional: toolCategory)
  domainId         String
  domain           AlternativeDomain @relation(fields: [domainId], references: [id])
  
  toolCategoryId   String?
  toolCategory     AlternativeToolCategory? @relation(fields: [toolCategoryId], references: [id])
  
  // What it replaces (many-to-many)
  replaces    AlternativeReplaces[]
  
  // Technical details
  license          String?          // "MIT", "Apache 2.0", "AGPL"
  languages        String[]         // ["TypeScript", "Vue"]
  platforms        String[]         // ["Web", "Desktop", "Mobile", "Self-hosted", "Cloud"]
  deploymentOptions String[]        // ["Docker", "Kubernetes", "Binary", "Cloud"]
  
  // User-focused metadata
  pricingModel     String?          // "free", "freemium", "open-core", "paid-support"
  setupDifficulty  String?          // "easy", "medium", "hard"
  maturityLevel    String?          // "stable", "beta", "alpha", "experimental"
  
  // Stats (can be synced from GitHub if projectId exists)
  stars            Int?
  forks            Int?
  lastUpdated      DateTime?
  
  // Admin & display
  isFeatured       Boolean  @default(false)
  isVerified       Boolean  @default(false)
  displayOrder     Int      @default(100)
  
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
  
  @@index([domainId])
  @@index([toolCategoryId])
  @@index([isFeatured])
  @@index([stars])
  @@index([name])
}

// ═══════════════════════════════════════════════════════════════════════════
// ALTERNATIVE REPLACES - Many-to-many: Alternative replaces ProprietaryTool
// ═══════════════════════════════════════════════════════════════════════════

model AlternativeReplaces {
  id              String   @id @default(cuid())
  
  alternativeId   String
  alternative     Alternative @relation(fields: [alternativeId], references: [id], onDelete: Cascade)
  
  proprietaryId   String
  proprietary     ProprietaryTool @relation(fields: [proprietaryId], references: [id], onDelete: Cascade)
  
  // How well does it replace? (optional future feature)
  matchScore      Int?     // 0-100, how complete is the replacement
  notes           String?  // "Missing feature X, but has Y"
  
  createdAt       DateTime @default(now())
  
  @@unique([alternativeId, proprietaryId])
  @@index([alternativeId])
  @@index([proprietaryId])
}
```

### Modify Existing Project Model

Add this relation to the existing `Project` model:

```prisma
model Project {
  // ... existing fields ...
  
  // Link to alternative (if this project is an alternative tool)
  alternative Alternative?
}
```

---

## API Routes

### Public API Routes

#### 1. `GET /api/alternatives` - List Main Categories

**Purpose**: Landing page - show all main categories with counts

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️",
      "description": "Tools for developers...",
      "displayOrder": 1,
      "domainCount": 8,
      "alternativeCount": 156
    }
  ]
}
```

---

#### 2. `GET /api/alternatives/search` - Global Search

**Purpose**: Search across all alternatives and proprietary tools

**Query Params**:
- `q` (required): Search query
- `limit`: Max results (default: 20)

**Response**:
```json
{
  "success": true,
  "data": {
    "alternatives": [
      {
        "id": "...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "...",
        "domain": { "slug": "web-development", "name": "Web Development" },
        "mainCategory": { "slug": "tech", "name": "Tech" },
        "replaces": ["Postman", "Insomnia"]
      }
    ],
    "proprietaryTools": [
      {
        "id": "...",
        "slug": "postman",
        "name": "Postman",
        "alternativeCount": 4
      }
    ]
  },
  "query": "postman"
}
```

---

#### 3. `GET /api/alternatives/[mainCategory]` - List Domains

**Purpose**: Show domains within a main category

**Response**:
```json
{
  "success": true,
  "data": {
    "category": {
      "id": "...",
      "slug": "tech",
      "name": "Tech",
      "icon": "🖥️",
      "description": "..."
    },
    "domains": [
      {
        "id": "...",
        "slug": "web-development",
        "name": "Web Development",
        "icon": "🌐",
        "alternativeCount": 45,
        "hasToolCategories": true
      }
    ],
    "popularAlternatives": [
      { "slug": "hoppscotch", "name": "Hoppscotch", "replaces": ["Postman"] }
    ]
  }
}
```

---

#### 4. `GET /api/alternatives/[mainCategory]/[domain]` - List Alternatives in Domain

**Purpose**: Show tool categories (if any) and alternatives in a domain

**Query Params**:
- `toolCategory`: Filter by tool category slug
- `platform`: Filter by platform (Web, Desktop, etc.)
- `license`: Filter by license
- `sort`: stars, name, updated (default: stars)
- `page`, `limit`: Pagination

**Response**:
```json
{
  "success": true,
  "data": {
    "category": { "slug": "tech", "name": "Tech" },
    "domain": {
      "id": "...",
      "slug": "web-development",
      "name": "Web Development",
      "icon": "🌐"
    },
    "toolCategories": [
      { "slug": "ides-editors", "name": "IDEs & Editors", "count": 8 },
      { "slug": "api-tools", "name": "API Tools", "count": 6 }
    ],
    "alternatives": [
      {
        "id": "...",
        "slug": "hoppscotch",
        "name": "Hoppscotch",
        "tagline": "...",
        "logo": "...",
        "stars": 61000,
        "license": "MIT",
        "platforms": ["Web", "Desktop"],
        "toolCategory": { "slug": "api-tools", "name": "API Tools" },
        "replaces": [
          { "slug": "postman", "name": "Postman" }
        ],
        "goodFirstIssueCount": 12
      }
    ]
  },
  "pagination": { ... }
}
```

---

#### 5. `GET /api/alternatives/[mainCategory]/[domain]/[toolCategory]` - Filtered List

**Purpose**: Same as above but pre-filtered by tool category

**Response**: Same structure as domain endpoint, but filtered

---

#### 6. `GET /api/alternatives/tool/[slug]` - Single Alternative Detail

**Purpose**: Full detail page for one alternative

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "...",
    "slug": "hoppscotch",
    "name": "Hoppscotch",
    "tagline": "Open source API development ecosystem",
    "description": "Full markdown description...",
    "logo": "...",
    "screenshots": ["...", "..."],
    "website": "https://hoppscotch.io",
    "githubUrl": "https://github.com/hoppscotch/hoppscotch",
    "docsUrl": "https://docs.hoppscotch.io",
    "demoUrl": "https://hoppscotch.io",
    "license": "MIT",
    "languages": ["TypeScript", "Vue"],
    "platforms": ["Web", "Desktop", "Self-hosted"],
    "deploymentOptions": ["Docker", "Cloud"],
    "pricingModel": "free",
    "setupDifficulty": "easy",
    "maturityLevel": "stable",
    "stars": 61234,
    "forks": 4521,
    "lastUpdated": "2026-03-20T...",
    "isFeatured": true,
    "isVerified": true,
    "domain": {
      "slug": "web-development",
      "name": "Web Development",
      "mainCategory": { "slug": "tech", "name": "Tech" }
    },
    "toolCategory": {
      "slug": "api-tools",
      "name": "API Tools"
    },
    "replaces": [
      { "slug": "postman", "name": "Postman", "logo": "..." },
      { "slug": "insomnia", "name": "Insomnia", "logo": "..." }
    ],
    "project": {
      "id": "...",
      "fullName": "hoppscotch/hoppscotch",
      "goodFirstIssueCount": 12,
      "healthGrade": "A+"
    },
    "similarAlternatives": [
      { "slug": "insomnia", "name": "Insomnia" },
      { "slug": "bruno", "name": "Bruno" }
    ]
  }
}
```

---

#### 7. `GET /api/alternatives/proprietary` - List Proprietary Tools

**Purpose**: For search autocomplete - list tools that can be replaced

**Query Params**:
- `search`: Filter by name
- `limit`: Max results

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "...",
      "slug": "postman",
      "name": "Postman",
      "company": "Postman Inc",
      "logo": "...",
      "alternativeCount": 4
    }
  ]
}
```

---

### Admin API Routes

#### 1. Main Categories CRUD

**`GET /api/admin/alternatives/main-categories`**
- List all main categories with counts
- Query: `search`

**`POST /api/admin/alternatives/main-categories`**
- Create new main category
- Body: `{ slug, name, icon, description, displayOrder }`

**`GET /api/admin/alternatives/main-categories/[id]`**
- Get single main category

**`PATCH /api/admin/alternatives/main-categories/[id]`**
- Update main category

**`DELETE /api/admin/alternatives/main-categories/[id]`**
- Delete main category (cascade deletes domains, tool categories, alternatives)

---

#### 2. Domains CRUD

**`GET /api/admin/alternatives/domains`**
- List all domains
- Query: `search`, `mainCategoryId`

**`POST /api/admin/alternatives/domains`**
- Create new domain
- Body: `{ slug, name, icon, description, displayOrder, mainCategoryId }`

**`GET /api/admin/alternatives/domains/[id]`**
- Get single domain with tool categories

**`PATCH /api/admin/alternatives/domains/[id]`**
- Update domain

**`DELETE /api/admin/alternatives/domains/[id]`**
- Delete domain

---

#### 3. Tool Categories CRUD

**`GET /api/admin/alternatives/tool-categories`**
- List all tool categories
- Query: `search`, `domainId`

**`POST /api/admin/alternatives/tool-categories`**
- Create new tool category
- Body: `{ slug, name, icon, description, displayOrder, domainId }`

**`GET /api/admin/alternatives/tool-categories/[id]`**
- Get single tool category

**`PATCH /api/admin/alternatives/tool-categories/[id]`**
- Update tool category

**`DELETE /api/admin/alternatives/tool-categories/[id]`**
- Delete tool category

---

#### 4. Proprietary Tools CRUD

**`GET /api/admin/alternatives/proprietary`**
- List all proprietary tools
- Query: `search`

**`POST /api/admin/alternatives/proprietary`**
- Create new proprietary tool
- Body: `{ slug, name, company, logo, website, description }`

**`GET /api/admin/alternatives/proprietary/[id]`**
- Get single proprietary tool with alternatives count

**`PATCH /api/admin/alternatives/proprietary/[id]`**
- Update proprietary tool

**`DELETE /api/admin/alternatives/proprietary/[id]`**
- Delete proprietary tool

---

#### 5. Alternatives CRUD

**`GET /api/admin/alternatives`**
- List all alternatives
- Query: `search`, `domainId`, `toolCategoryId`, `isFeatured`, `isVerified`

**`POST /api/admin/alternatives`**
- Create new alternative
- Body: Full alternative data

**`GET /api/admin/alternatives/[id]`**
- Get single alternative with all relations

**`PATCH /api/admin/alternatives/[id]`**
- Update alternative

**`DELETE /api/admin/alternatives/[id]`**
- Delete alternative

---

#### 6. Manage "Replaces" Relationships

**`GET /api/admin/alternatives/[id]/replaces`**
- List proprietary tools this alternative replaces

**`POST /api/admin/alternatives/[id]/replaces`**
- Add a "replaces" relationship
- Body: `{ proprietaryId }`

**`DELETE /api/admin/alternatives/[id]/replaces`**
- Remove a "replaces" relationship
- Body: `{ proprietaryId }`

---

#### 7. Statistics

**`GET /api/admin/alternatives/stats`**
- Get statistics for admin dashboard

**Response**:
```json
{
  "success": true,
  "data": {
    "totalMainCategories": 10,
    "totalDomains": 45,
    "totalToolCategories": 120,
    "totalAlternatives": 350,
    "totalProprietaryTools": 200,
    "featuredCount": 25,
    "verifiedCount": 180,
    "linkedToProjectCount": 150,
    "recentlyAdded": [...]
  }
}
```

---

## Implementation Details

### Type Definitions (`lib/types/alternative.ts`)

```typescript
// ═══════════════════════════════════════════════════════════════════════════
// ALTERNATIVE TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface MainCategoryListItem {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  domainCount: number;
  alternativeCount: number;
}

export interface DomainListItem {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  alternativeCount: number;
  hasToolCategories: boolean;
}

export interface ToolCategoryListItem {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  count: number;
}

export interface AlternativeListItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  logo: string | null;
  stars: number | null;
  license: string | null;
  platforms: string[];
  setupDifficulty: string | null;
  isFeatured: boolean;
  isVerified: boolean;
  toolCategory: { slug: string; name: string } | null;
  replaces: { slug: string; name: string }[];
  goodFirstIssueCount?: number;
}

export interface AlternativeDetail extends AlternativeListItem {
  description: string | null;
  screenshots: string[];
  website: string | null;
  githubUrl: string | null;
  docsUrl: string | null;
  demoUrl: string | null;
  languages: string[];
  deploymentOptions: string[];
  pricingModel: string | null;
  maturityLevel: string | null;
  forks: number | null;
  lastUpdated: string | null;
  domain: {
    slug: string;
    name: string;
    mainCategory: { slug: string; name: string };
  };
  project: {
    id: string;
    fullName: string;
    goodFirstIssueCount: number;
    healthGrade: string | null;
  } | null;
  similarAlternatives: { slug: string; name: string }[];
}

export interface ProprietaryToolListItem {
  id: string;
  slug: string;
  name: string;
  company: string | null;
  logo: string | null;
  alternativeCount: number;
}

// API Response types
export interface AlternativesListResponse {
  success: boolean;
  data: AlternativeListItem[];
  pagination: {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface AlternativeDetailResponse {
  success: boolean;
  data: AlternativeDetail;
}

// Sort options
export const ALTERNATIVE_SORT_OPTIONS = [
  { value: "stars", order: "desc", label: "Most Stars" },
  { value: "stars", order: "asc", label: "Least Stars" },
  { value: "name", order: "asc", label: "Name (A-Z)" },
  { value: "name", order: "desc", label: "Name (Z-A)" },
  { value: "updatedAt", order: "desc", label: "Recently Updated" },
] as const;

// Platform options
export const PLATFORM_OPTIONS = [
  "Web",
  "Desktop", 
  "Mobile",
  "Self-hosted",
  "Cloud",
  "CLI",
] as const;

// License options
export const LICENSE_OPTIONS = [
  "MIT",
  "Apache-2.0",
  "GPL-3.0",
  "AGPL-3.0",
  "BSD-3-Clause",
  "MPL-2.0",
  "ISC",
  "Unlicense",
] as const;

// Setup difficulty options
export const SETUP_DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
] as const;

// Maturity level options
export const MATURITY_LEVEL_OPTIONS = [
  { value: "stable", label: "Stable" },
  { value: "beta", label: "Beta" },
  { value: "alpha", label: "Alpha" },
  { value: "experimental", label: "Experimental" },
] as const;

// Pricing model options
export const PRICING_MODEL_OPTIONS = [
  { value: "free", label: "Completely Free" },
  { value: "freemium", label: "Freemium" },
  { value: "open-core", label: "Open Core" },
  { value: "paid-support", label: "Paid Support" },
] as const;
```

---

## Implementation Order

### Phase 1: Database Foundation

1. **Add models to `prisma/schema.prisma`**
   - Add all 6 new models
   - Add relation to Project model
   - Run `npx prisma migrate dev --name add_alternatives`

2. **Create types file `lib/types/alternative.ts`**
   - All TypeScript interfaces
   - Constants for options

### Phase 2: Admin API (CRUD)

Build admin APIs first so we can populate data:

3. **Main Categories Admin**
   - `app/api/admin/alternatives/main-categories/route.ts` (GET, POST)
   - `app/api/admin/alternatives/main-categories/[id]/route.ts` (GET, PATCH, DELETE)

4. **Domains Admin**
   - `app/api/admin/alternatives/domains/route.ts` (GET, POST)
   - `app/api/admin/alternatives/domains/[id]/route.ts` (GET, PATCH, DELETE)

5. **Tool Categories Admin**
   - `app/api/admin/alternatives/tool-categories/route.ts` (GET, POST)
   - `app/api/admin/alternatives/tool-categories/[id]/route.ts` (GET, PATCH, DELETE)

6. **Proprietary Tools Admin**
   - `app/api/admin/alternatives/proprietary/route.ts` (GET, POST)
   - `app/api/admin/alternatives/proprietary/[id]/route.ts` (GET, PATCH, DELETE)

7. **Alternatives Admin**
   - `app/api/admin/alternatives/route.ts` (GET, POST)
   - `app/api/admin/alternatives/[id]/route.ts` (GET, PATCH, DELETE)
   - `app/api/admin/alternatives/[id]/replaces/route.ts` (GET, POST, DELETE)

8. **Admin Stats**
   - `app/api/admin/alternatives/stats/route.ts` (GET)

### Phase 3: Public API

9. **Main Categories List**
   - `app/api/alternatives/route.ts` (GET)

10. **Category Detail with Domains**
    - `app/api/alternatives/[mainCategory]/route.ts` (GET)

11. **Domain Detail with Alternatives**
    - `app/api/alternatives/[mainCategory]/[domain]/route.ts` (GET)

12. **Tool Category Filter**
    - `app/api/alternatives/[mainCategory]/[domain]/[toolCategory]/route.ts` (GET)

13. **Single Alternative Detail**
    - `app/api/alternatives/tool/[slug]/route.ts` (GET)

14. **Search**
    - `app/api/alternatives/search/route.ts` (GET)

15. **Proprietary Tools List**
    - `app/api/alternatives/proprietary/route.ts` (GET)

### Phase 4: Seed Data

16. **Create seed script**
    - `prisma/seed-alternatives.ts`
    - Add npm script to `package.json`

---

## File Count Summary

| Category | Files | Routes |
|----------|-------|--------|
| **Types** | 1 | - |
| **Public API** | 7 | 7 GET |
| **Admin API** | 12 | 24 (GET/POST/PATCH/DELETE) |
| **Seed Script** | 1 | - |
| **Total** | **21 files** | **31 routes** |

---

## Next Steps

After this document is approved:

1. Start with Phase 1 (Database)
2. Then Phase 2 (Admin APIs)
3. Then Phase 3 (Public APIs)
4. Finally Phase 4 (Seed Data)

Each phase can be tested independently before moving to the next.

---

*Document created: March 2026*
