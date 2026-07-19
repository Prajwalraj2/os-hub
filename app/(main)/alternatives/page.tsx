"use client";

/**
 * Alternatives Explorer
 * =====================
 *
 * Faceted browse of open-source alternatives — mirrors the Projects explorer.
 * - Compact heading + search
 * - Drill row: Main Category → Domain → Tool Category
 * - Filter toolbar (license/pricing/platform) + Cards/Table toggle
 * - Cards show the "replaces X" relationship
 * Fully theme-aware. Drives /api/alternatives via URL params.
 */

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { AlternativeCard, AlternativeCardSkeleton } from "@/components/alternatives/alternative-card";
import { AlternativeTable } from "@/components/alternatives/alternative-table";
import { AlternativeToolbar } from "@/components/alternatives/alternative-toolbar";
import { AlternativeBrowse } from "@/components/alternatives/alternative-browse";
import type { AlternativeListItem } from "@/lib/types/alternatives";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface AltPagination {
  page: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

function AlternativesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<AlternativeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<AltPagination>({
    page: 1,
    total: 0,
    totalPages: 0,
    hasMore: false,
  });

  const currentSearch = searchParams.get("search") || "";
  const currentPage = parseInt(searchParams.get("page") || "1");
  const view = searchParams.get("view") === "table" ? "table" : "cards";

  const fetchAlternatives = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams(searchParams.toString());
      if (!params.has("limit")) params.set("limit", "12");
      const res = await fetch(`/api/alternatives?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.data);
        setPagination(data.pagination);
      } else {
        setError("Failed to load alternatives");
      }
    } catch (err) {
      setError("Failed to load alternatives");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchAlternatives();
  }, [fetchAlternatives]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const search = formData.get("search") as string;
    const params = new URLSearchParams(searchParams.toString());
    if (search) params.set("search", search);
    else params.delete("search");
    params.set("page", "1");
    router.push(`/alternatives?${params.toString()}`);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/alternatives?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Heading + search 
      <div className="mb-6 space-y-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Open Source Alternatives
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Swap proprietary tools for open-source ones you can self-host and contribute to.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="search"
              defaultValue={currentSearch}
              placeholder="Search alternatives or the tool they replace…"
              className="pl-9"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </div>
*/}
      {/* Drill row */}
      <AlternativeBrowse />

      {/* Toolbar */}
      <div className="mt-4">
        <AlternativeToolbar />
      </div>

      {/* Results count */}
      <p className="mt-5 mb-4 text-sm text-muted-foreground">
        {loading ? (
          "Loading…"
        ) : (
          <>
            <span className="font-semibold text-foreground">
              {pagination.total.toLocaleString()}
            </span>{" "}
            alternatives found
          </>
        )}
      </p>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-center text-sm text-destructive">
          {error}
          <button onClick={fetchAlternatives} className="ml-2 underline hover:no-underline">
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && view === "cards" && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <AlternativeCardSkeleton key={i} />
          ))}
        </div>
      )}
      {loading && view === "table" && (
        <div className="h-72 w-full animate-pulse rounded-xl border bg-muted/40" />
      )}

      {/* Empty */}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-xl border bg-card py-16 text-center">
          <div className="text-5xl">🔄</div>
          <h3 className="mt-4 text-lg font-semibold text-foreground">No alternatives found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your filters or search terms
          </p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/alternatives")}>
            Clear filters
          </Button>
        </div>
      )}

      {/* Results — cards or table */}
      {!loading &&
        !error &&
        items.length > 0 &&
        (view === "table" ? (
          <AlternativeTable alternatives={items} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((a) => (
              <AlternativeCard key={a.id} alternative={a} />
            ))}
          </div>
        ))}

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
          >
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

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={!pagination.hasMore}
          >
            Next →
          </Button>
        </div>
      )}
    </div>
  );
}

export default function AlternativesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 space-y-4">
            <div className="h-8 w-64 animate-pulse rounded bg-muted" />
            <div className="h-10 w-full max-w-2xl animate-pulse rounded bg-muted" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <AlternativeCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <AlternativesContent />
    </Suspense>
  );
}
