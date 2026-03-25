"use client";

/**
 * Search Page
 * ===========
 * 
 * Search results for alternatives and proprietary tools.
 * Route: /alternatives/search
 */

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  AlternativeCard,
  AlternativeCardSkeleton,
  SearchBarCompact,
} from "@/components/alternatives";

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface SearchResults {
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
  proprietaryTools: {
    id: string;
    slug: string;
    name: string;
    company: string | null;
    logo: string | null;
    description: string | null;
    alternativeCount: number;
  }[];
}

// ═══════════════════════════════════════════════════════════════════════════
// SEARCH CONTENT COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch search results
  const fetchResults = useCallback(async () => {
    if (!query.trim()) {
      setResults(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/alternatives/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();

      if (data.success) {
        setResults(data.data);
      } else {
        setError(data.error || "Search failed");
      }
    } catch (err) {
      console.error("Search failed:", err);
      setError("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  const handleSearch = (newQuery: string) => {
    router.push(`/alternatives/search?q=${encodeURIComponent(newQuery)}`);
  };

  const totalResults =
    (results?.alternatives.length || 0) + (results?.proprietaryTools.length || 0);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Search Header */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link href="/alternatives" className="hover:text-gray-700 transition-colors">
              Alternatives
            </Link>
            <span>/</span>
            <span>Search</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-4">Search Alternatives</h1>

          {/* Search Bar */}
          <div className="max-w-2xl">
            <SearchBarCompact
              defaultValue={query}
              placeholder="Search for tools or alternatives..."
              onSearch={handleSearch}
            />
          </div>

          {/* Results count */}
          {query && !loading && (
            <p className="mt-4 text-sm text-gray-600">
              {totalResults === 0 ? (
                <>No results found for "{query}"</>
              ) : (
                <>
                  Found <span className="font-semibold">{totalResults}</span> results for "{query}"
                </>
              )}
            </p>
          )}
        </div>
      </section>

      {/* Results */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* No query state */}
        {!query && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-xl font-semibold text-gray-900">Search for alternatives</h2>
            <p className="mt-2 text-gray-600">
              Enter a tool name to find open source alternatives
            </p>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="space-y-8">
            <div>
              <div className="h-6 w-48 animate-pulse rounded bg-gray-200 mb-4" />
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <AlternativeCardSkeleton key={i} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="rounded-lg bg-red-50 p-4 text-center text-red-600">
            {error}
            <button
              onClick={fetchResults}
              className="ml-2 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {!loading && results && (
          <div className="space-y-12">
            {/* Proprietary Tools Section */}
            {results.proprietaryTools.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  🏢 Proprietary Tools
                  <span className="text-sm font-normal text-gray-500">
                    ({results.proprietaryTools.length} results)
                  </span>
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {results.proprietaryTools.map((tool) => (
                    <Link
                      key={tool.id}
                      href={`/alternatives/replaces/${tool.slug}`}
                      className="group block"
                    >
                      <div className="rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-emerald-300 hover:shadow-md">
                        <div className="flex items-center gap-3">
                          {tool.logo ? (
                            <img
                              src={tool.logo}
                              alt={tool.name}
                              className="h-12 w-12 rounded-lg object-contain bg-gray-50"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-xl font-bold text-gray-400">
                              {tool.name[0]}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-gray-900 group-hover:text-emerald-600 truncate">
                              {tool.name}
                            </h3>
                            {tool.company && (
                              <p className="text-sm text-gray-500 truncate">by {tool.company}</p>
                            )}
                          </div>
                        </div>
                        {tool.description && (
                          <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                            {tool.description}
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-sm text-emerald-600 font-medium">
                            {tool.alternativeCount} open source alternatives
                          </span>
                          <span className="text-gray-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all">
                            →
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Alternatives Section */}
            {results.alternatives.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  🔄 Open Source Alternatives
                  <span className="text-sm font-normal text-gray-500">
                    ({results.alternatives.length} results)
                  </span>
                </h2>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {results.alternatives.map((alt) => (
                    <AlternativeCard key={alt.id} alternative={alt} />
                  ))}
                </div>
              </div>
            )}

            {/* No results */}
            {results.alternatives.length === 0 && results.proprietaryTools.length === 0 && (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <h2 className="text-xl font-semibold text-gray-900">No results found</h2>
                <p className="mt-2 text-gray-600">
                  Try a different search term or browse by category
                </p>
                <Link
                  href="/alternatives"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                >
                  Browse Categories
                </Link>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE EXPORT WITH SUSPENSE
// ═══════════════════════════════════════════════════════════════════════════

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
          <section className="border-b border-gray-200 bg-white">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              <div className="h-8 w-48 animate-pulse rounded bg-gray-200 mb-4" />
              <div className="h-10 w-full max-w-2xl animate-pulse rounded-lg bg-gray-200" />
            </div>
          </section>
          <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <AlternativeCardSkeleton key={i} />
              ))}
            </div>
          </section>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
