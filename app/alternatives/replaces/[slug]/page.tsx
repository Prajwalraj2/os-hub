"use client";

/**
 * Proprietary Tool Page (Replaces)
 * ================================
 * 
 * Shows all open source alternatives to a specific proprietary tool.
 * Route: /alternatives/replaces/[slug]
 * Example: /alternatives/replaces/postman -> "Find alternatives to Postman"
 */

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { notFound } from "next/navigation";
import {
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

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface ProprietaryToolData {
  id: string;
  slug: string;
  name: string;
  company: string | null;
  logo: string | null;
  website: string | null;
  description: string | null;
  totalAlternatives: number;
  alternatives: {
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
    matchScore: number | null;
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
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

const SORT_OPTIONS = [
  { value: "matchScore-desc", label: "Best Match" },
  { value: "stars-desc", label: "Most Stars" },
  { value: "stars-asc", label: "Least Stars" },
  { value: "name-asc", label: "Name (A-Z)" },
];

// ═══════════════════════════════════════════════════════════════════════════
// PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function ProprietaryToolPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState<ProprietaryToolData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get current filter values from URL
  const currentPage = parseInt(searchParams.get("page") || "1");
  const currentSort = searchParams.get("sort") || "matchScore";
  const currentOrder = searchParams.get("order") || "desc";
  const currentSortValue = `${currentSort}-${currentOrder}`;

  // Fetch data
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", currentPage.toString());
      params.set("limit", "12");
      params.set("sort", currentSort);
      params.set("order", currentOrder);

      const res = await fetch(
        `/api/alternatives/proprietary/${resolvedParams.slug}?${params.toString()}`
      );
      const responseData = await res.json();

      if (!res.ok || !responseData.success) {
        if (res.status === 404) {
          setError("not_found");
        } else {
          setError(responseData.error || "Failed to load data");
        }
        return;
      }

      setData(responseData.data);
    } catch (err) {
      console.error("Failed to fetch proprietary tool:", err);
      setError("Failed to load data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [resolvedParams.slug, currentPage, currentSort, currentOrder]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handlers
  const handleSortChange = (value: string) => {
    const [sort, order] = value.split("-");
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", sort);
    params.set("order", order);
    params.set("page", "1");
    router.push(`/alternatives/replaces/${resolvedParams.slug}?${params.toString()}`);
  };

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/alternatives/replaces/${resolvedParams.slug}?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (error === "not_found") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link href="/alternatives" className="hover:text-gray-700 transition-colors">
              Alternatives
            </Link>
            <span>/</span>
            <span>Replaces</span>
          </div>

          {loading ? (
            <div className="flex items-center gap-6">
              <div className="h-20 w-20 animate-pulse rounded-2xl bg-gray-200" />
              <div className="space-y-3">
                <div className="h-8 w-80 animate-pulse rounded bg-gray-200" />
                <div className="h-5 w-64 animate-pulse rounded bg-gray-200" />
              </div>
            </div>
          ) : data ? (
            <div className="flex flex-col sm:flex-row items-start gap-6">
              {/* Logo */}
              {data.logo ? (
                <img
                  src={data.logo}
                  alt={data.name}
                  className="h-20 w-20 rounded-2xl object-contain bg-gray-50 p-2 border border-gray-200"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gray-100 text-3xl font-bold text-gray-400">
                  {data.name[0]}
                </div>
              )}

              {/* Info */}
              <div>
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                  Looking for {data.name} alternatives?
                </h1>
                {data.company && (
                  <p className="mt-1 text-gray-500">by {data.company}</p>
                )}
                {data.description && (
                  <p className="mt-2 text-gray-600 max-w-2xl">{data.description}</p>
                )}
                <p className="mt-3 text-emerald-600 font-medium">
                  {data.totalAlternatives} open source alternatives available
                </p>

                {/* External link */}
                {data.website && (
                  <a
                    href={data.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
                  >
                    Visit {data.name} website
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Error State */}
        {error && error !== "not_found" && (
          <div className="rounded-lg bg-red-50 p-4 text-center text-red-600 mb-8">
            {error}
            <button
              onClick={fetchData}
              className="ml-2 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Results Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            {loading ? (
              "Loading..."
            ) : (
              <>
                <span className="font-semibold">{data?.pagination.total || 0}</span> open source
                alternatives to {data?.name}
              </>
            )}
          </p>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Sort by:</span>
            <Select value={currentSortValue} onValueChange={handleSortChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <AlternativeCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && (!data?.alternatives || data.alternatives.length === 0) && (
          <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center">
            <div className="text-6xl">🔍</div>
            <h3 className="mt-4 text-xl font-semibold text-gray-900">
              No alternatives found
            </h3>
            <p className="mt-2 text-gray-600">
              We don't have any open source alternatives for this tool yet.
            </p>
            <Link
              href="/alternatives"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Browse All Alternatives
            </Link>
          </div>
        )}

        {/* Alternatives Grid */}
        {!loading && data?.alternatives && data.alternatives.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.alternatives.map((alt) => (
              <div key={alt.id} className="relative">
                {/* Match score badge */}
                {alt.matchScore !== null && alt.matchScore > 0 && (
                  <div className="absolute -top-2 -right-2 z-10">
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
                      {alt.matchScore}% match
                    </span>
                  </div>
                )}
                <AlternativeCard alternative={alt} />
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && data?.pagination && data.pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              ← Previous
            </button>

            <div className="flex items-center gap-1">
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

              {Array.from({ length: 5 }, (_, i) => {
                const pageNum = currentPage - 2 + i;
                if (pageNum < 1 || pageNum > data.pagination.totalPages) return null;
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

              {currentPage < data.pagination.totalPages - 2 && (
                <>
                  {currentPage < data.pagination.totalPages - 3 && (
                    <span className="px-2 text-gray-400">...</span>
                  )}
                  <button
                    onClick={() => goToPage(data.pagination.totalPages)}
                    className="h-10 w-10 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    {data.pagination.totalPages}
                  </button>
                </>
              )}
            </div>

            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={!data.pagination.hasMore}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next →
            </button>
          </div>
        )}

        {/* Bottom CTA */}
        {!loading && data && (
          <div className="mt-12 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-center text-white">
            <h2 className="text-xl font-bold">
              Know another alternative to {data.name}?
            </h2>
            <p className="mt-2 text-emerald-100">
              Help the community by suggesting open source alternatives.
            </p>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-emerald-600 shadow-lg transition-all hover:bg-emerald-50"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              Suggest an Alternative
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
