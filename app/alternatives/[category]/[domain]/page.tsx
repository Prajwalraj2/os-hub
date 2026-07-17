"use client";

/**
 * Domain Page
 * ===========
 * 
 * Shows alternatives within a specific domain.
 * Route: /alternatives/[category]/[domain]
 */

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import {
  ToolCategoryChips,
  ToolCategoryChipsSkeleton,
  AlternativeCard,
  AlternativeCardSkeleton,
} from "@/components/alternatives";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALTERNATIVES_SORT_OPTIONS } from "@/lib/types/alternatives";

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface DomainData {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  mainCategory: {
    id: string;
    slug: string;
    name: string;
    icon: string | null;
  };
  toolCategories: {
    id: string;
    slug: string;
    name: string;
    icon: string | null;
    alternativeCount: number;
  }[];
  totalAlternatives: number;
}

interface AlternativeItem {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  logo: string | null;
  website: string | null;
  githubUrl: string | null;
  license: string | null;
  pricingModel: string | null;
  platforms: string[];
  languages: string[];
  stars: number | null;
  isFeatured: boolean;
  isVerified: boolean;
  replaces: {
    id: string;
    slug: string;
    name: string;
    logo: string | null;
  }[];
  domain: {
    id: string;
    slug: string;
    name: string;
  };
  toolCategory: {
    id: string;
    slug: string;
    name: string;
  } | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function DomainPage({
  params,
}: {
  params: Promise<{ category: string; domain: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [domain, setDomain] = useState<DomainData | null>(null);
  const [alternatives, setAlternatives] = useState<AlternativeItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loadingDomain, setLoadingDomain] = useState(true);
  const [loadingAlternatives, setLoadingAlternatives] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get current filter values from URL
  const currentPage = parseInt(searchParams.get("page") || "1");
  const currentSort = searchParams.get("sort") || "stars";
  const currentOrder = searchParams.get("order") || "desc";
  const currentSortValue = `${currentSort}-${currentOrder}`;

  // Fetch domain data
  useEffect(() => {
    async function fetchDomain() {
      setLoadingDomain(true);

      try {
        const res = await fetch(`/api/alternatives/domains/${resolvedParams.domain}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          if (res.status === 404) {
            setError("not_found");
          } else {
            setError(data.error || "Failed to load domain");
          }
          return;
        }

        setDomain(data.data);
      } catch (err) {
        console.error("Failed to fetch domain:", err);
        setError("Failed to load domain. Please try again.");
      } finally {
        setLoadingDomain(false);
      }
    }

    fetchDomain();
  }, [resolvedParams.domain]);

  // Fetch alternatives
  const fetchAlternatives = useCallback(async () => {
    setLoadingAlternatives(true);

    try {
      const params = new URLSearchParams();
      params.set("domain", resolvedParams.domain);
      params.set("page", currentPage.toString());
      params.set("limit", "12");
      params.set("sort", currentSort);
      params.set("order", currentOrder);

      const res = await fetch(`/api/alternatives?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setAlternatives(data.data);
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error("Failed to fetch alternatives:", err);
    } finally {
      setLoadingAlternatives(false);
    }
  }, [resolvedParams.domain, currentPage, currentSort, currentOrder]);

  useEffect(() => {
    if (!error) {
      fetchAlternatives();
    }
  }, [fetchAlternatives, error]);

  // Handlers
  const handleSortChange = (value: string) => {
    const [sort, order] = value.split("-");
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", sort);
    params.set("order", order);
    params.set("page", "1");
    router.push(`/alternatives/${resolvedParams.category}/${resolvedParams.domain}?${params.toString()}`);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/alternatives/${resolvedParams.category}/${resolvedParams.domain}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (error === "not_found") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-10">
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-white/80 mb-4">
            <Link href="/alternatives" className="hover:text-white transition-colors">
              Alternatives
            </Link>
            <span>/</span>
            {loadingDomain ? (
              <div className="h-4 w-16 animate-pulse rounded bg-white/20" />
            ) : domain ? (
              <Link
                href={`/alternatives/${domain.mainCategory.slug}`}
                className="hover:text-white transition-colors"
              >
                {domain.mainCategory.name}
              </Link>
            ) : null}
          </div>

          {/* Title */}
          {loadingDomain ? (
            <div>
              <div className="h-9 w-72 animate-pulse rounded bg-white/20" />
              <div className="mt-2 h-5 w-48 animate-pulse rounded bg-white/10" />
            </div>
          ) : domain ? (
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl flex items-center gap-3">
                {domain.mainCategory.icon && <span>{domain.mainCategory.icon}</span>}
                {domain.mainCategory.name}
                <span className="text-white/60">→</span>
                {domain.icon && <span>{domain.icon}</span>}
                {domain.name}
              </h1>
              {domain.description && (
                <p className="mt-2 text-emerald-100 max-w-2xl">
                  {domain.description}
                </p>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {/* Tool Category Chips */}
      {domain && domain.toolCategories.length > 0 && (
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <h2 className="text-sm font-medium text-gray-500 mb-3">Filter by tool type:</h2>
            <ToolCategoryChips
              toolCategories={domain.toolCategories}
              categorySlug={resolvedParams.category}
              domainSlug={resolvedParams.domain}
              totalAlternatives={domain.totalAlternatives}
            />
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Error State */}
        {error && error !== "not_found" && (
          <div className="rounded-lg bg-red-50 p-4 text-center text-red-600 mb-8">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-2 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Results Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            {loadingAlternatives ? (
              "Loading..."
            ) : (
              <>
                <span className="font-semibold">{pagination?.total || 0}</span> alternatives found
              </>
            )}
          </p>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            <Select value={currentSortValue} onValueChange={handleSortChange}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ALTERNATIVES_SORT_OPTIONS.map((option, index) => (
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

        {/* Loading State */}
        {loadingAlternatives && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <AlternativeCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loadingAlternatives && alternatives.length === 0 && (
          <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center">
            <div className="text-6xl">🔍</div>
            <h3 className="mt-4 text-xl font-semibold text-gray-900">
              No alternatives found
            </h3>
            <p className="mt-2 text-gray-600">
              Try a different filter or check back later
            </p>
          </div>
        )}

        {/* Alternatives Grid */}
        {!loadingAlternatives && alternatives.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {alternatives.map((alt) => (
              <AlternativeCard key={alt.id} alternative={alt} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loadingAlternatives && pagination && pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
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
                        ? "bg-emerald-600 text-white"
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
              disabled={!pagination.hasMore}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
