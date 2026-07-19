"use client";

/**
 * Programs Listing
 * ================
 *
 * Filter-first browse of open-source programs (GSoC, Hacktoberfest, MLH…).
 * Compact heading + search, a horizontal filter toolbar (status / category /
 * stipend / advanced / sort), and deadline-focused cards. Fully theme-aware.
 */

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { ProgramCard, ProgramCardSkeleton } from "@/components/programs/program-card";
import { ProgramToolbar } from "@/components/programs/program-toolbar";
import { ProgramListItem, ProgramsListResponse } from "@/lib/types/program";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function ProgramsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [programs, setPrograms] = useState<ProgramListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const currentSearch = searchParams.get("search") || "";
  const currentPage = parseInt(searchParams.get("page") || "1");

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams(searchParams.toString());
      if (!params.has("limit")) params.set("limit", "12");
      const res = await fetch(`/api/programs?${params.toString()}`);
      const data: ProgramsListResponse = await res.json();
      if (data.success) {
        setPrograms(data.data);
        setPagination(data.pagination);
      } else {
        setError("Failed to load programs");
      }
    } catch (err) {
      setError("Failed to load programs");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get("search") as string;
    const params = new URLSearchParams(searchParams.toString());
    if (search) params.set("search", search);
    else params.delete("search");
    params.set("page", "1");
    router.push(`/programs?${params.toString()}`);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/programs?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Heading + search */}
      <div className="mb-6 space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Open Source Programs</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Mentorships, stipends and contribution drives — track deadlines before they close.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="search"
              defaultValue={currentSearch}
              placeholder="Search programs by name or organization…"
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </div>

      {/* Toolbar */}
      <ProgramToolbar />

      {/* Results count */}
      <p className="mt-5 mb-4 text-sm text-muted-foreground">
        {loading ? (
          "Loading…"
        ) : (
          <>
            <span className="font-semibold text-foreground">
              {pagination.totalCount.toLocaleString()}
            </span>{" "}
            programs found
          </>
        )}
      </p>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-center text-sm text-destructive">
          {error}
          <button onClick={fetchPrograms} className="ml-2 underline hover:no-underline">
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProgramCardSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && programs.length === 0 && (
        <div className="rounded-xl border bg-card py-16 text-center">
          <div className="text-5xl">🔍</div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No programs found</h3>
          <p className="mt-1 text-sm text-muted-foreground">Try adjusting your filters or search terms</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/programs")}>
            Clear filters
          </Button>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && programs.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {programs.map((program) => (
            <ProgramCard key={program.id} program={program} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => goToPage(currentPage - 1)} disabled={!pagination.hasPrevPage}>
            ← Previous
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }, (_, i) => {
              const pageNum = currentPage - 2 + i;
              if (pageNum < 1 || pageNum > pagination.totalPages) return null;
              return (
                <button
                  key={pageNum}
                  onClick={() => goToPage(pageNum)}
                  className={`h-9 w-9 rounded-md text-sm font-medium transition-colors ${
                    pageNum === currentPage
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          <Button variant="outline" size="sm" onClick={() => goToPage(currentPage + 1)} disabled={!pagination.hasNextPage}>
            Next →
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ProgramsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 space-y-4">
            <div className="h-8 w-56 animate-pulse rounded bg-muted" />
            <div className="h-10 w-full max-w-2xl animate-pulse rounded bg-muted" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProgramCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ProgramsContent />
    </Suspense>
  );
}
