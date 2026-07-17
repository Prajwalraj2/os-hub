"use client";

/**
 * Alternative Detail Page
 * =======================
 * 
 * Shows full details of a single alternative.
 * Route: /alternatives/tool/[slug]
 */

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlternativeCard } from "@/components/alternatives";
import {
  SETUP_DIFFICULTY_CONFIG,
  MATURITY_LEVEL_CONFIG,
  PRICING_MODEL_CONFIG,
} from "@/lib/types/alternatives";

// ═══════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════

interface AlternativeDetail {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  logo: string | null;
  screenshots: string[];
  website: string | null;
  githubUrl: string | null;
  docsUrl: string | null;
  demoUrl: string | null;
  license: string | null;
  languages: string[];
  platforms: string[];
  deploymentOptions: string[];
  pricingModel: string | null;
  setupDifficulty: string | null;
  maturityLevel: string | null;
  stars: number | null;
  forks: number | null;
  lastUpdated: string | null;
  isFeatured: boolean;
  isVerified: boolean;
  replaces: {
    id: string;
    slug: string;
    name: string;
    company: string | null;
    logo: string | null;
    website: string | null;
    matchScore: number | null;
    notes: string | null;
  }[];
  domain: {
    id: string;
    slug: string;
    name: string;
    mainCategory: {
      id: string;
      slug: string;
      name: string;
    };
  };
  toolCategory: {
    id: string;
    slug: string;
    name: string;
  } | null;
  project: {
    id: string;
    fullName: string;
    stars: number;
    forks: number;
    healthGrade: string | null;
    goodFirstIssueCount: number;
  } | null;
  relatedAlternatives: {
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

const PLATFORM_ICONS: Record<string, string> = {
  Web: "🌐",
  Desktop: "💻",
  Mobile: "📱",
  "Self-hosted": "🏠",
  Cloud: "☁️",
  CLI: "⌨️",
  "Browser Extension": "🧩",
};

// ═══════════════════════════════════════════════════════════════════════════
// PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

export default function AlternativeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = use(params);
  const [alternative, setAlternative] = useState<AlternativeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAlternative() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/alternatives/${resolvedParams.slug}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          if (res.status === 404) {
            setError("not_found");
          } else {
            setError(data.error || "Failed to load alternative");
          }
          return;
        }

        setAlternative(data.data);
      } catch (err) {
        console.error("Failed to fetch alternative:", err);
        setError("Failed to load alternative. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchAlternative();
  }, [resolvedParams.slug]);

  if (error === "not_found") {
    notFound();
  }

  const setupConfig = alternative?.setupDifficulty
    ? SETUP_DIFFICULTY_CONFIG[alternative.setupDifficulty as keyof typeof SETUP_DIFFICULTY_CONFIG]
    : null;

  const maturityConfig = alternative?.maturityLevel
    ? MATURITY_LEVEL_CONFIG[alternative.maturityLevel as keyof typeof MATURITY_LEVEL_CONFIG]
    : null;

  const pricingConfig = alternative?.pricingModel
    ? PRICING_MODEL_CONFIG[alternative.pricingModel as keyof typeof PRICING_MODEL_CONFIG]
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Breadcrumb */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
            <Link href="/alternatives" className="hover:text-gray-700 transition-colors">
              Alternatives
            </Link>
            {loading ? (
              <>
                <span>/</span>
                <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
              </>
            ) : alternative ? (
              <>
                <span>/</span>
                <Link
                  href={`/alternatives/${alternative.domain.mainCategory.slug}`}
                  className="hover:text-gray-700 transition-colors"
                >
                  {alternative.domain.mainCategory.name}
                </Link>
                <span>/</span>
                <Link
                  href={`/alternatives/${alternative.domain.mainCategory.slug}/${alternative.domain.slug}`}
                  className="hover:text-gray-700 transition-colors"
                >
                  {alternative.domain.name}
                </Link>
                {alternative.toolCategory && (
                  <>
                    <span>/</span>
                    <Link
                      href={`/alternatives/${alternative.domain.mainCategory.slug}/${alternative.domain.slug}/${alternative.toolCategory.slug}`}
                      className="hover:text-gray-700 transition-colors"
                    >
                      {alternative.toolCategory.name}
                    </Link>
                  </>
                )}
              </>
            ) : null}
          </div>
        </div>
      </section>

      {/* Hero Card */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="h-24 w-24 animate-pulse rounded-2xl bg-gray-200" />
              <div className="flex-1 space-y-4">
                <div className="h-8 w-64 animate-pulse rounded bg-gray-200" />
                <div className="h-5 w-96 animate-pulse rounded bg-gray-200" />
                <div className="flex gap-4">
                  <div className="h-6 w-20 animate-pulse rounded bg-gray-200" />
                  <div className="h-6 w-20 animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            </div>
          </div>
        ) : alternative ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Logo */}
              {alternative.logo ? (
                <img
                  src={alternative.logo}
                  alt={alternative.name}
                  className="h-24 w-24 rounded-2xl object-contain bg-gray-50 p-2"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100 text-4xl font-bold text-emerald-600">
                  {alternative.name[0]}
                </div>
              )}

              {/* Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="text-3xl font-bold text-gray-900">{alternative.name}</h1>
                      {alternative.isVerified && (
                        <span title="Verified">
                          <svg className="h-6 w-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        </span>
                      )}
                      {alternative.isFeatured && (
                        <span className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-xs font-semibold text-white">
                          ⭐ Featured
                        </span>
                      )}
                    </div>
                    {alternative.tagline && (
                      <p className="mt-2 text-lg text-gray-600">{alternative.tagline}</p>
                    )}
                  </div>
                </div>

                {/* Replaces */}
                {alternative.replaces.length > 0 && (
                  <div className="mt-4">
                    <span className="text-sm text-gray-500">Replaces: </span>
                    <div className="inline-flex flex-wrap gap-2 ml-1">
                      {alternative.replaces.map((tool) => (
                        <Link
                          key={tool.id}
                          href={`/alternatives/replaces/${tool.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                        >
                          {tool.logo && (
                            <img src={tool.logo} alt={tool.name} className="h-4 w-4 rounded" />
                          )}
                          {tool.name}
                          {tool.matchScore && (
                            <span className="text-xs text-gray-500">({tool.matchScore}%)</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  {alternative.stars !== null && (
                    <span className="flex items-center gap-1.5">
                      <svg className="h-5 w-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-semibold">{alternative.stars.toLocaleString()}</span>
                      <span className="text-gray-500">stars</span>
                    </span>
                  )}
                  {alternative.forks !== null && (
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                      </svg>
                      <span>{alternative.forks.toLocaleString()}</span>
                      <span className="text-gray-500">forks</span>
                    </span>
                  )}
                  {alternative.license && (
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      {alternative.license}
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="mt-6 flex flex-wrap gap-3">
                  {alternative.website && (
                    <a
                      href={alternative.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
                    >
                      🌐 Website
                    </a>
                  )}
                  {alternative.githubUrl && (
                    <a
                      href={alternative.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                      </svg>
                      GitHub
                    </a>
                  )}
                  {alternative.docsUrl && (
                    <a
                      href={alternative.docsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                      📖 Docs
                    </a>
                  )}
                  {alternative.demoUrl && (
                    <a
                      href={alternative.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 transition-colors"
                    >
                      🎮 Demo
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Error State */}
        {error && error !== "not_found" && (
          <div className="rounded-lg bg-red-50 p-4 text-center text-red-600">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-2 underline hover:no-underline"
            >
              Try again
            </button>
          </div>
        )}
      </section>

      {/* Content Grid */}
      {!loading && alternative && (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description */}
              {alternative.description && (
                <div className="rounded-2xl border border-gray-200 bg-white p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">📋 Overview</h2>
                  <div className="prose prose-gray max-w-none">
                    <p className="text-gray-600 whitespace-pre-wrap">{alternative.description}</p>
                  </div>
                </div>
              )}

              {/* Contribute Section */}
              {alternative.project && alternative.project.goodFirstIssueCount > 0 && (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    🎯 Contribute to {alternative.name}
                  </h2>
                  <p className="text-gray-600 mb-4">
                    This project has{" "}
                    <span className="font-semibold text-green-600">
                      {alternative.project.goodFirstIssueCount} good first issues
                    </span>{" "}
                    waiting for contributors!
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href={`${alternative.githubUrl}/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-700 transition-colors"
                    >
                      View Good First Issues →
                    </a>
                    <Link
                      href={`/explore?search=${encodeURIComponent(alternative.project.fullName)}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-green-300 bg-white px-4 py-2 text-sm font-semibold text-green-700 shadow-sm hover:bg-green-50 transition-colors"
                    >
                      View on Explore
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Info */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">⚡ Quick Info</h2>
                <dl className="space-y-4">
                  {/* Category */}
                  <div>
                    <dt className="text-sm text-gray-500">Category</dt>
                    <dd className="mt-1 text-sm font-medium text-gray-900">
                      {alternative.toolCategory?.name || alternative.domain.name}
                    </dd>
                  </div>

                  {/* Platforms */}
                  {alternative.platforms.length > 0 && (
                    <div>
                      <dt className="text-sm text-gray-500">Platforms</dt>
                      <dd className="mt-1 flex flex-wrap gap-1">
                        {alternative.platforms.map((platform) => (
                          <span
                            key={platform}
                            className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
                          >
                            {PLATFORM_ICONS[platform] || "📦"} {platform}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}

                  {/* Setup Difficulty */}
                  {setupConfig && (
                    <div>
                      <dt className="text-sm text-gray-500">Setup Difficulty</dt>
                      <dd className="mt-1">
                        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${setupConfig.bgColor} ${setupConfig.color}`}>
                          {setupConfig.label}
                        </span>
                      </dd>
                    </div>
                  )}

                  {/* Maturity */}
                  {maturityConfig && (
                    <div>
                      <dt className="text-sm text-gray-500">Maturity</dt>
                      <dd className="mt-1">
                        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${maturityConfig.bgColor} ${maturityConfig.color}`}>
                          {maturityConfig.label}
                        </span>
                      </dd>
                    </div>
                  )}

                  {/* Pricing */}
                  {pricingConfig && (
                    <div>
                      <dt className="text-sm text-gray-500">Pricing</dt>
                      <dd className="mt-1">
                        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${pricingConfig.bgColor} ${pricingConfig.color}`}>
                          {pricingConfig.icon} {pricingConfig.label}
                        </span>
                      </dd>
                    </div>
                  )}

                  {/* Languages */}
                  {alternative.languages.length > 0 && (
                    <div>
                      <dt className="text-sm text-gray-500">Languages</dt>
                      <dd className="mt-1 flex flex-wrap gap-1">
                        {alternative.languages.map((lang) => (
                          <span
                            key={lang}
                            className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-600"
                          >
                            {lang}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}

                  {/* Deployment */}
                  {alternative.deploymentOptions.length > 0 && (
                    <div>
                      <dt className="text-sm text-gray-500">Deployment</dt>
                      <dd className="mt-1 flex flex-wrap gap-1">
                        {alternative.deploymentOptions.map((opt) => (
                          <span
                            key={opt}
                            className="rounded bg-blue-50 px-1.5 py-0.5 text-xs text-blue-600"
                          >
                            {opt}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>

          {/* Related Alternatives */}
          {alternative.relatedAlternatives && alternative.relatedAlternatives.length > 0 && (
            <div className="mt-12">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                🔄 Similar Alternatives
              </h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {alternative.relatedAlternatives.slice(0, 4).map((alt) => (
                  <AlternativeCard key={alt.id} alternative={alt} variant="compact" />
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
