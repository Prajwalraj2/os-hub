"use client";

/**
 * Alternatives Landing Page
 * =========================
 * 
 * Main entry point for the Open Source Alternatives feature.
 * Features:
 * - Hero section with search
 * - Stats bar
 * - Main category cards grid
 * - Featured alternatives
 */

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import {
  CategoryCard,
  CategoryCardSkeleton,
  AlternativeCard,
  AlternativeCardSkeleton,
  SearchBar,
} from "@/components/alternatives";

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface CategoryWithCount {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  alternativeCount: number;
  domains: {
    id: string;
    slug: string;
    name: string;
  }[];
}

interface Stats {
  totalMainCategories: number;
  totalDomains: number;
  totalToolCategories: number;
  totalProprietaryTools: number;
  totalAlternatives: number;
  featuredAlternatives: number;
}

interface FeaturedAlternative {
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

// ═══════════════════════════════════════════════════════════════════════════
// MAIN CONTENT COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function AlternativesContent() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [featured, setFeatured] = useState<FeaturedAlternative[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const [categoriesRes, statsRes, featuredRes] = await Promise.all([
          fetch("/api/alternatives/categories"),
          fetch("/api/alternatives/stats"),
          fetch("/api/alternatives/featured?limit=8"),
        ]);

        const [categoriesData, statsData, featuredData] = await Promise.all([
          categoriesRes.json(),
          statsRes.json(),
          featuredRes.json(),
        ]);

        if (categoriesData.success) {
          setCategories(categoriesData.data);
        }
        if (statsData.success) {
          setStats(statsData.data);
        }
        if (featuredData.success) {
          setFeatured(featuredData.data);
        }
      } catch (err) {
        console.error("Failed to fetch alternatives data:", err);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-16">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm mb-4">
              🔄 Open Source Alternatives
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Find Open Source Replacements
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-emerald-100">
              Discover free and open source alternatives to your favorite proprietary tools.
              Contribute to projects you actually want to use.
            </p>

            {/* Search */}
            <SearchBar className="mt-8" />
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      {stats && (
        <section className="border-b border-gray-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🔄</span>
                <span>
                  <span className="font-semibold text-gray-900">{stats.totalAlternatives}</span>
                  <span className="text-gray-500"> Alternatives</span>
                </span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div className="flex items-center gap-2">
                <span className="text-2xl">📁</span>
                <span>
                  <span className="font-semibold text-gray-900">{stats.totalMainCategories}</span>
                  <span className="text-gray-500"> Categories</span>
                </span>
              </div>
              <div className="h-4 w-px bg-gray-300" />
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏢</span>
                <span>
                  <span className="font-semibold text-gray-900">{stats.totalProprietaryTools}</span>
                  <span className="text-gray-500"> Tools Replaced</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Error State */}
        {error && (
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

        {/* Categories Section */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Browse by Field</h2>
          <p className="mt-1 text-gray-600">
            Choose your industry or area of interest to find relevant alternatives
          </p>

          {/* Loading State */}
          {loading && (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CategoryCardSkeleton key={i} />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && categories.length === 0 && (
            <div className="mt-6 rounded-2xl border border-gray-200 bg-white py-16 text-center">
              <div className="text-6xl">📦</div>
              <h3 className="mt-4 text-xl font-semibold text-gray-900">
                No categories yet
              </h3>
              <p className="mt-2 text-gray-600">
                Categories will appear here once they are added.
              </p>
            </div>
          )}

          {/* Categories Grid */}
          {!loading && categories.length > 0 && (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          )}
        </div>

        {/* Featured Alternatives Section */}
        {featured.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  ⭐ Featured Alternatives
                </h2>
                <p className="mt-1 text-gray-600">
                  Popular open source tools recommended by the community
                </p>
              </div>
              <Link
                href="/alternatives/search?featured=true"
                className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
              >
                View all →
              </Link>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <AlternativeCardSkeleton key={i} />
                ))}
              </div>
            )}

            {/* Featured Grid */}
            {!loading && (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featured.slice(0, 8).map((alt) => (
                  <AlternativeCard key={alt.id} alternative={alt} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-16 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 p-8 text-center text-white">
          <h2 className="text-2xl font-bold">
            Can't find what you're looking for?
          </h2>
          <p className="mt-2 text-emerald-100">
            Search for any proprietary tool and we'll show you open source alternatives.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/alternatives/search"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-emerald-600 shadow-lg transition-all hover:bg-emerald-50"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search Alternatives
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              Suggest an Alternative
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE EXPORT WITH SUSPENSE
// ═══════════════════════════════════════════════════════════════════════════

export default function AlternativesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 to-white">
          {/* Hero skeleton */}
          <section className="border-b border-gray-200 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-16">
            <div className="mx-auto max-w-7xl px-4 text-center">
              <div className="mx-auto h-8 w-48 animate-pulse rounded-full bg-white/20" />
              <div className="mx-auto mt-4 h-12 w-96 animate-pulse rounded bg-white/20" />
              <div className="mx-auto mt-4 h-6 w-80 animate-pulse rounded bg-white/10" />
              <div className="mx-auto mt-8 h-14 w-full max-w-2xl animate-pulse rounded-xl bg-white/20" />
            </div>
          </section>
          {/* Content skeleton */}
          <section className="mx-auto max-w-7xl px-4 py-12">
            <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
            <div className="mt-2 h-5 w-64 animate-pulse rounded bg-gray-200" />
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CategoryCardSkeleton key={i} />
              ))}
            </div>
          </section>
        </div>
      }
    >
      <AlternativesContent />
    </Suspense>
  );
}
