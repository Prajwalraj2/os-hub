"use client";

/**
 * Category Page
 * =============
 * 
 * Shows a main category with its domains and popular alternatives.
 * Route: /alternatives/[category]
 */

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DomainChips,
  DomainChipsSkeleton,
  AlternativeCard,
  AlternativeCardSkeleton,
} from "@/components/alternatives";

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface CategoryData {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  description: string | null;
  displayOrder: number;
  totalAlternatives: number;
  domains: {
    id: string;
    slug: string;
    name: string;
    icon: string | null;
    alternativeCount: number;
  }[];
  featuredAlternatives: {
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
}

// ═══════════════════════════════════════════════════════════════════════════
// PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const resolvedParams = use(params);
  const [category, setCategory] = useState<CategoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchCategory() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/alternatives/categories/${resolvedParams.category}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          if (res.status === 404) {
            setError("not_found");
          } else {
            setError(data.error || "Failed to load category");
          }
          return;
        }

        setCategory(data.data);
      } catch (err) {
        console.error("Failed to fetch category:", err);
        setError("Failed to load category. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchCategory();
  }, [resolvedParams.category]);

  if (error === "not_found") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-200 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-12">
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
          {/* Breadcrumb */}
          <Link
            href="/alternatives"
            className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors mb-4"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Alternatives
          </Link>

          {/* Title */}
          {loading ? (
            <div>
              <div className="h-10 w-64 animate-pulse rounded bg-white/20" />
              <div className="mt-2 h-6 w-96 animate-pulse rounded bg-white/10" />
            </div>
          ) : category ? (
            <div>
              <h1 className="text-3xl font-bold text-white sm:text-4xl flex items-center gap-3">
                {category.icon && <span className="text-4xl">{category.icon}</span>}
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-2 text-lg text-emerald-100 max-w-2xl">
                  {category.description}
                </p>
              )}
              <p className="mt-2 text-sm text-white/70">
                {category.totalAlternatives} alternatives across {category.domains.length} domains
              </p>
            </div>
          ) : null}
        </div>
      </section>

      {/* Domain Chips Section */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h2 className="text-sm font-medium text-gray-500 mb-3">Choose your domain:</h2>
          {loading ? (
            <DomainChipsSkeleton count={6} />
          ) : category ? (
            <DomainChips
              domains={category.domains}
              categorySlug={category.slug}
            />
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
              onClick={() => window.location.reload()}
              className="ml-2 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Popular Alternatives */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                🔥 Popular in {loading ? "..." : category?.name}
              </h2>
              <p className="mt-1 text-sm text-gray-600">
                Top alternatives in this category
              </p>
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
          {!loading && (!category?.featuredAlternatives || category.featuredAlternatives.length === 0) && (
            <div className="rounded-2xl border border-gray-200 bg-white py-16 text-center">
              <div className="text-6xl">📦</div>
              <h3 className="mt-4 text-xl font-semibold text-gray-900">
                No alternatives yet
              </h3>
              <p className="mt-2 text-gray-600">
                Select a domain above to browse alternatives
              </p>
            </div>
          )}

          {/* Alternatives Grid */}
          {!loading && category?.featuredAlternatives && category.featuredAlternatives.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {category.featuredAlternatives.map((alt) => (
                <AlternativeCard key={alt.id} alternative={alt} />
              ))}
            </div>
          )}
        </div>

        {/* View All CTA */}
        {!loading && category && category.domains.length > 0 && (
          <div className="mt-12 text-center">
            <p className="text-gray-600 mb-4">
              Select a domain above to see all alternatives, or browse all {category.totalAlternatives} alternatives in {category.name}
            </p>
            <Link
              href={`/alternatives/search?mainCategory=${category.slug}`}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition-all hover:bg-emerald-700"
            >
              View All {category.name} Alternatives
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
