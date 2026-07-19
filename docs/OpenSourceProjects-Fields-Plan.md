# OS Hub — Fields / Categories & New App Shell — Decisions & Implementation Plan

> Status: **In progress.** Phases 1–5 complete (backend, admin, app shell, and
> the faceted Projects explorer). Next: Phase 6 (polish).
>
> Progress:
> - [x] **Phase 1 — Schema & DB** — `Category` model + `Project.categoryId` added,
>   `prisma db push` applied to Neon, `lib/services/category.ts` written.
> - [x] **Phase 2 — Seed** — `prisma/seed-categories.ts` + `seed:categories`
>   script; seeded 23 categories / 5 roots; `ancestorIds` paths verified.
> - [x] **Phase 3 — Public API** — `GET /api/categories` (tree + optional subtree
>   counts); `GET /api/projects` extended with `categoryId` (subtree via
>   `ancestorIds`) + `groupOnly`; `category` added to the project select.
>   Verified: subtree bubbling + groupOnly both correct.
> - [x] **Phase 4 — Admin** — project tagging (inline Field picker in the admin
>   projects list + detail page, `categoryId` added to PATCH allowlist) AND the
>   Category tree editor (`/admin/categories`: add/rename/reorder/move/delete)
>   with admin CRUD API. "Fields" nav item added to the admin sidebar.
> - [x] **Phase 5 — App shell + Explore frontend** — full-width `MainHeader`
>   (brand + navigation-menu + theme + auth), inset (rounded) sidebar, slim
>   breadcrumb bar. Home page removed (`/` → `/explore`). Breadcrumb override
>   context so the explorer shows the real field path (`Open Source Projects ›
>   Tech › Web Development`). Faceted `FieldBrowse` drill row wired to the real
>   categories + projects API (`categoryId` subtree filter + "this group only").
>   Verified: Tech 12 / Web Dev 7 / Web Dev groupOnly 1 / API Tools 2.
> - [ ] **Phase 6 — Polish**

---

## 1. Context & Goal

OS Hub helps people **discover open-source projects to contribute to**. The core
insight driving this feature: people contribute best to tools **in their own
field** — a web developer already understands API tools, frontend frameworks and
testing tools, uses them daily, and can therefore read the code and spot good
first issues far more easily than they could in, say, a cybersecurity project.

So we want the Projects explorer to be organised around **Fields** (Web
Development, Cybersecurity, AI/LLM, DevOps, Design, …), each of which can contain
**sub tool-groups** (Web Dev → API Tools, Frontend Frameworks, Databases…), to an
**arbitrary depth** (some fields have no sub-groups; some nest several levels).
Above the fields we also want a **super-category** layer (Tech, Design,
Productivity, Video, Business…).

Alongside this we are moving the whole product to a **new sidebar-based UI**
(replacing the current header nav), tentatively branded **"Everything at
OpenSource"**, that exposes every section of the site directly in a left sidebar.

---

## 2. Key Decisions (with rationale)

| # | Decision | Rationale |
|---|----------|-----------|
| D1 | **One self-referential `Category` tree** models super-categories, fields, tool-groups and nested groups — *not* a fixed chain of tables. | Depth is unknown/arbitrary. A table with `parentId → self` handles any depth for free. "Super-category" = root node; "field" = its child; "tool-group" = deeper child; a field with no sub-groups is just a leaf. No special-casing. |
| D2 | **Super-categories are not a separate concept** — they are simply the **root nodes** of the same tree. | Avoids a second parallel model; the tree naturally is Super-cat → Field → Group → … |
| D3 | **Projects are tagged manually by admins.** Stars, PRs, health, issues keep syncing from GitHub automatically. | Auto-inference from GitHub topics is noisy; admin curation is accurate and the catalogue grows slowly enough to hand-tag. |
| D4 | **One category per project** (single-category), for now. | Simpler filtering & schema. If we ever need multi-category, it becomes a join table with no other changes — not a dead end. |
| D5 | **UX is faceted browse, not folder-drilling.** The project list + filters are visible immediately on landing; the field tree is an *optional* refinement above the list, never a gate. | Serves both the field-driven user (drill down) and the "just let me search" user (ignore fields entirely). Matches GitHub Explore / npm / Product Hunt patterns. |
| D6 | **Landing shows nothing pre-selected** (all categories, breadcrumb = "Home"). | Doesn't nudge search-only users into a field. |
| D7 | **Viewing a node shows its whole subtree by default** (node + all descendants' projects), with a **"This group only"** toggle to narrow to items tagged directly at that node. | A Web Dev person wants to see their whole world by default. |
| D8 | **Search ignores tree position** — it queries every project regardless of where the breadcrumb points, and shows a banner + per-result field tag so the user stays oriented. | The "I don't care about fields, just search" path. |
| D9 | **Navigation = breadcrumb + a single "drill row" of the current node's children.** History lives in the breadcrumb; the drill row shows where you can go next. Stacked rows also acceptable on wide screens. | Keeps arbitrary depth visually clean — never more than one choice-row; breadcrumb carries the path. |
| D10 | **Long drill rows truncate with "+ See more".** On small screens rows stack vertically. | Some levels will have 15+ children; avoid a wall of pills. |
| D11 | **Two result views: Cards (default) and Table.** | Cards for discovery feel; table (the existing `components/ui/table.tsx`) for dense power-comparison. |
| D12 | **`ancestorIds` materialized path on each Category** (self + all ancestors) drives subtree queries and pill counts. | Avoids recursive CTEs on every request; subtree lookup becomes an indexed array-contains. Cost = rewrite descendants' `ancestorIds` on the rare admin "move node" action. |
| D13 | **Two navigation planes: sidebar = app-content nav, header = meta/company nav.** The sidebar lists what you browse *inside* the product (Projects, Programs, Alternatives…); the header holds things *about* the product/org (Blogs, About, Social, auth). | Prevents the two kinds of navigation from competing. The sidebar stays a clean catalogue; the header stays a marketing/meta strip. |
| D14 | **Header uses shadcn `navigation-menu`** with grouped dropdowns (Company ▾, Community ▾) rather than a flat row of links. | The header list will keep growing; dropdown panels keep it tidy and give social links a home. |

### Header ("Everything at OpenSource" top bar)

Full-width top bar above the sidebar (per current layout). Contents, left → right:

- **Brand** — "Everything at OpenSource", links to home.
- **Navigation menu** (shadcn `navigation-menu`):
  - **Blogs** — plain link. *(Open question, see §6: company blog vs. the curated `Blog` directory / "Learnings" sidebar item — decide what this points to.)*
  - **Company ▾** — About Company, Contact, Careers (grows over time).
  - **Community ▾** — social links panel: GitHub, X/Twitter, Discord, LinkedIn (+ "Join our Discord").
- **Theme toggle** (light/dark).
- **Auth** — "Sign In" (GitHub OAuth); becomes an avatar + user menu (Dashboard, Bookmarks, Settings, Sign out) when logged in.

Future header additions land as more links or new dropdown groups without restructuring.

### Future / parked ideas (not in this build)
- **Open-source product releases** — a Product-Hunt-style feature where users publish their own OSS projects.
- **Multi-category tagging** for projects (D4 upgrade path).
- Auto-suggest a category from GitHub topics/language for the admin to approve (hybrid of D3).

---

## 3. UX Spec (settled)

Reference: the clickable mockup built during this discussion.

- **App shell:** left **sidebar** with every section (Open Source Projects,
  Programs, Alternatives, Events, Communities & Groups, Learnings, Company OS
  Portals). Top bar has global **search** + brand "Everything at OpenSource".
- **Projects page layout (top → bottom of content area):**
  1. Global search (in top bar) — searches every project, ignores tree (D8).
  2. **Breadcrumb** — `Home › Tech › Web Development` (the path / history).
  3. **Drill row** — pills for the current node's children, each with a subtree
     count; click to descend (D9). Truncates with "See more" (D10).
  4. **Filter bar** — Language, Stars (min), Health grade, Has good first issues,
     **This group only** (D7), Sort, Cards/Table toggle.
  5. **Results** — card grid or table; each card shows name, owner, description,
     language, stars, health grade, good-first-issues count, field tag, program
     badges.
- Every other section (Programs, Alternatives, …) reuses the same shell and gets
  its **own filter bar** in the same slot.

---

## 4. Data Model Changes

### 4.1 New model — `Category`

```prisma
model Category {
  id          String     @id @default(cuid())
  name        String
  slug        String     @unique          // /explore/tech/web-development/api-tools
  parentId    String?                     // null = super-category (root)
  parent      Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryTree")
  ancestorIds String[]                    // [self, ...all ancestors] — materialized path (D12)
  sortOrder   Int        @default(0)      // pill / list ordering
  icon        String?                     // optional lucide icon name for the UI
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
  projects    Project[]                   // one-to-many (single category, D4)

  @@index([parentId])
  @@index([ancestorIds])
}
```

### 4.2 Modified model — `Project`

```prisma
model Project {
  // …existing fields unchanged…
  categoryId String?
  category   Category? @relation(fields: [categoryId], references: [id])

  @@index([categoryId])
}
```

> Note: single-category is a plain FK. Upgrading to multi-category later means
> replacing `categoryId`/`category` with a `ProjectCategory` join model — no other
> model changes.

---

## 5. Implementation Plan (phased, by file)

Legend: **[new]** create file · **[mod]** modify existing file

### Phase 1 — Schema & DB
- **[mod]** `prisma/schema.prisma` — add `Category`, add `Project.categoryId` + relation + indexes.
- Run migration (`prisma migrate dev` / `db push` per project convention).
- **[new]** `lib/services/category.ts` — helpers:
  - `computeAncestorIds(parentId)` — build the materialized path on create/move.
  - `getSubtreeCategoryIds(categoryId)` — categories where `ancestorIds has id`.
  - `moveCategory(id, newParentId)` — reparent + rewrite descendants' `ancestorIds`.
  - `getCategoryTree()` — nested tree for the UI.
  - `getSubtreeProjectCounts()` — counts per node for the drill-row pills.

### Phase 2 — Seed
- **[new]** `prisma/seed-categories.ts` — real super-categories → fields → a first
  pass of tool-groups (Tech/Design/Productivity/Video/Business; Web Dev, App Dev,
  AI/LLM, Cybersecurity, DevOps, …; API Tools, Frontend, Databases, Testing, …).
- **[mod]** `package.json` — add `"seed:categories": "tsx prisma/seed-categories.ts"`.

### Phase 3 — Public API
- **[new]** `app/api/categories/route.ts` — `GET` returns the category tree
  (+ optional subtree project counts).
- **[mod]** `app/api/projects/route.ts` — accept `categoryId` (filter to that
  node's subtree via `ancestorIds`) and `groupOnly=true` (exact node only, D7);
  keep existing language/stars/health/gfi/sort/pagination filters.
- **[new, optional]** `app/api/categories/[slug]/route.ts` — resolve a slug path
  to a node for deep-linkable breadcrumb URLs.

### Phase 4 — Admin (curation, D3)
- **[new]** `app/(admin)/admin/categories/page.tsx` — tree editor (create, rename,
  reorder via `sortOrder`, nest/move).
- **[new]** `app/api/admin/categories/route.ts` + `app/api/admin/categories/[id]/route.ts`
  — CRUD + reorder + move (guarded by `requireAdmin()` from `lib/admin/auth.ts`).
- **[mod]** admin projects UI (`app/(admin)/admin/projects/…`) + its API
  (`app/api/admin/projects/[id]/route.ts`) — add a "Category" selector to tag a
  project.

### Phase 5 — New App Shell (header + sidebar) + Explore frontend
- **[new]** `components/layout/app-sidebar.tsx` — the app-content sidebar (shadcn
  sidebar block): the 7 Discover sections (D13). Later: user dashboard group.
- **[new]** `components/layout/site-header.tsx` — full-width top bar (D13): brand,
  `navigation-menu` (Blogs, Company ▾, Community ▾), theme toggle, auth button.
- **[new]** `components/ui/navigation-menu.tsx` — add via `npx shadcn add navigation-menu` (D14).
- **[new]** `components/layout/auth-button.tsx` — "Sign In" ↔ avatar/user menu.
- **[mod]** root layout (`app/layout.tsx`) — mount header + sidebar shell around
  page content; retire/replace the old `components/header.tsx`.
- **[mod / new]** Projects explore page (currently `app/explore/…`):
  - **[new]** `components/projects/category-breadcrumb.tsx`
  - **[new]** `components/projects/category-drill-row.tsx` (with See-more, D10)
  - **[new]** `components/projects/project-filter-bar.tsx`
  - **[new]** `components/projects/project-card.tsx` / `project-table.tsx`
  - **[new]** `components/projects/view-toggle.tsx`
  - **[new]** `hooks/use-category-tree.ts`, `hooks/use-projects-query.ts`
    (or server-component data fetching per current app conventions).

### Phase 6 — Polish
- Responsive stacking of the drill row on small screens (D10).
- Empty / loading / error states.
- Deep-linkable breadcrumb URLs (slug path) if `[slug]` route added.

### Rollout order
Schema → Seed → API → Admin (so real data can be tagged) → Frontend → Polish.
The frontend can be wired against the existing Projects mockup for markup.

---

## 6. Open Questions to revisit before Phase 5
- Do we keep `app/explore` as the Projects route, or move Projects to `/` under
  the new shell? (Affects the sidebar's "active" logic.)
- Same faceted-tree treatment is desired for **Alternatives** (it already has a
  fixed 3-level taxonomy — decide whether to migrate it onto the generic
  `Category` tree or keep its dedicated models).
- **Header "Blogs":** does it link to the company's *own* blog (marketing
  content, a new model/page) or to the existing curated `Blog` directory /
  "Open Source Learnings" sidebar item? These are different destinations.
- Where do the **social links** live long-term — header "Community ▾" only, or
  also a footer? (Footer not yet in scope.)
