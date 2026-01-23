"use client";

/**
 * Explore Page
 * =============
 * 
 * The main project browsing experience.
 * Features:
 * - Hero section with search
 * - Filter sidebar (collapsible on mobile)
 * - Project cards grid
 * - Pagination
 * - URL-based filter persistence
 */

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProjectCard, ProjectCardSkeleton } from "@/components/projects/project-card";
import { ProjectFilters, MobileFilterButton } from "@/components/projects/project-filters";
import { ProjectListItem, ProjectsListResponse, SORT_OPTIONS } from "@/lib/types/project";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

// ═══════════════════════════════════════════════════════════════════════════
// MAIN EXPLORE PAGE CONTENT
// ═══════════════════════════════════════════════════════════════════════════

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // State
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Get current filter values from URL
  const currentSearch = searchParams.get("search") || "";
  const currentPage = parseInt(searchParams.get("page") || "1");
  const currentSort = searchParams.get("sort") || "stars";
  const currentOrder = searchParams.get("order") || "desc";

  // Combined sort value for the dropdown
  const currentSortValue = `${currentSort}-${currentOrder}`;

  // ═══════════════════════════════════════════════════════════════════════════
  // FETCH PROJECTS
  // ═══════════════════════════════════════════════════════════════════════════

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Build query string from current URL params
      const params = new URLSearchParams(searchParams.toString());
      if (!params.has("limit")) params.set("limit", "12");

      const response = await fetch(`/api/projects?${params.toString()}`);
      const data: ProjectsListResponse = await response.json();

      if (data.success) {
        setProjects(data.data);
        setPagination(data.pagination);
      } else {
        setError("Failed to load projects");
      }
    } catch (err) {
      setError("Failed to load projects");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  // ═══════════════════════════════════════════════════════════════════════════
  // HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get("search") as string;
    
    const params = new URLSearchParams(searchParams.toString());
    if (search) {
      params.set("search", search);
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`/explore?${params.toString()}`);
  };

  const handleSortChange = (value: string) => {
    const [sort, order] = value.split("-");
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", sort);
    params.set("order", order);
    params.set("page", "1");
    router.push(`/explore?${params.toString()}`);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/explore?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-20">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Explore Open Source Projects
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-base text-slate-300">
              Discover projects to contribute to. Filter by language, stars, programs, and more.
            </p>

            {/* Search form */}
            <form onSubmit={handleSearch} className="mx-auto mt-6 max-w-2xl">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <svg
                    className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  <input
                    type="text"
                    name="search"
                    defaultValue={currentSearch}
                    placeholder="Search projects by name, description, or owner..."
                    className="w-full rounded-xl border-0 bg-white/95 py-3 pl-12 pr-4 text-gray-900 shadow-lg backdrop-blur-sm placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-lg transition-all hover:bg-blue-500"
                >
                  Search
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <ProjectFilters onFiltersChange={() => setMobileFiltersOpen(false)} />
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1">
            {/* Results Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {/* Mobile filter button */}
                <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                  <SheetTrigger asChild>
                    <MobileFilterButton onClick={() => setMobileFiltersOpen(true)} />
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 overflow-y-auto">
                    <SheetHeader>
                      <SheetTitle>Filters</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <ProjectFilters onFiltersChange={() => setMobileFiltersOpen(false)} />
                    </div>
                  </SheetContent>
                </Sheet>

                {/* Results count */}
                <p className="text-sm text-gray-600">
                  {loading ? (
                    "Loading..."
                  ) : (
                    <>
                      <span className="font-semibold">{pagination.totalCount.toLocaleString()}</span> projects found
                    </>
                  )}
                </p>
              </div>

              {/* Sort dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <Select value={currentSortValue} onValueChange={handleSortChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option, index) => (
                      <SelectItem
                        key={`${option.value}-${option.order}-${index}`}
                        value={`${option.value}-${option.order}`}
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Error State */}
            {error && (
              <div className="rounded-lg bg-red-50 p-4 text-center text-red-600">
                {error}
                <button
                  onClick={fetchProjects}
                  className="ml-2 underline hover:no-underline"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProjectCardSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && projects.length === 0 && (
              <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center">
                <div className="text-6xl">🔍</div>
                <h3 className="mt-4 text-xl font-semibold text-gray-900">
                  No projects found
                </h3>
                <p className="mt-2 text-gray-600">
                  Try adjusting your filters or search terms
                </p>
                <button
                  onClick={() => router.push("/explore")}
                  className="mt-4 rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Projects Grid */}
            {!loading && !error && projects.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && pagination.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={!pagination.hasPrevPage}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ← Previous
                </button>

                <div className="flex items-center gap-1">
                  {/* First page */}
                  {currentPage > 3 && (
                    <>
                      <button
                        onClick={() => goToPage(1)}
                        className="h-10 w-10 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
                      >
                        1
                      </button>
                      {currentPage > 4 && <span className="px-2 text-gray-400">...</span>}
                    </>
                  )}

                  {/* Page numbers around current */}
                  {Array.from({ length: 5 }, (_, i) => {
                    const pageNum = currentPage - 2 + i;
                    if (pageNum < 1 || pageNum > pagination.totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => goToPage(pageNum)}
                        className={`h-10 w-10 rounded-lg text-sm font-medium transition-colors ${
                          pageNum === currentPage
                            ? "bg-blue-600 text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  {/* Last page */}
                  {currentPage < pagination.totalPages - 2 && (
                    <>
                      {currentPage < pagination.totalPages - 3 && (
                        <span className="px-2 text-gray-400">...</span>
                      )}
                      <button
                        onClick={() => goToPage(pagination.totalPages)}
                        className="h-10 w-10 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
                      >
                        {pagination.totalPages}
                      </button>
                    </>
                  )}
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next →
                </button>
              </div>
            )}
          </main>
        </div>
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE EXPORT WITH SUSPENSE
// ═══════════════════════════════════════════════════════════════════════════

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
          <section className="border-b border-gray-200 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12">
            <div className="mx-auto max-w-7xl px-4 text-center">
              <div className="mx-auto h-10 w-64 animate-pulse rounded bg-white/20" />
              <div className="mx-auto mt-3 h-5 w-96 animate-pulse rounded bg-white/10" />
            </div>
          </section>
          <section className="mx-auto max-w-7xl px-4 py-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </div>
          </section>
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}

