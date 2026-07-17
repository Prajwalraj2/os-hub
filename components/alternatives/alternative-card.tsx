"use client";

import Link from "next/link";
import { formatStars, PRICING_MODEL_CONFIG } from "@/lib/types/alternatives";

interface AlternativeCardProps {
  alternative: {
    id: string;
    slug: string;
    name: string;
    tagline?: string | null;
    logo?: string | null;
    website?: string | null;
    githubUrl?: string | null;
    license?: string | null;
    pricingModel?: string | null;
    platforms?: string[];
    languages?: string[];
    stars?: number | null;
    isFeatured?: boolean;
    isVerified?: boolean;
    replaces?: {
      id: string;
      slug: string;
      name: string;
      logo?: string | null;
    }[];
    domain: {
      id: string;
      slug: string;
      name: string;
    };
    toolCategory?: {
      id: string;
      slug: string;
      name: string;
    } | null;
    project?: {
      goodFirstIssueCount: number;
      hasGoodFirstIssues: boolean;
    } | null;
  };
  variant?: "default" | "compact" | "featured";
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

export function AlternativeCard({ alternative, variant = "default" }: AlternativeCardProps) {
  const pricingConfig = alternative.pricingModel 
    ? PRICING_MODEL_CONFIG[alternative.pricingModel as keyof typeof PRICING_MODEL_CONFIG] 
    : null;

  if (variant === "compact") {
    return (
      <Link href={`/alternatives/tool/${alternative.slug}`} className="group block">
        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 transition-all hover:border-emerald-300 hover:shadow-md">
          {/* Logo */}
          {alternative.logo ? (
            <img
              src={alternative.logo}
              alt={alternative.name}
              className="h-10 w-10 rounded-lg object-contain bg-gray-50"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-100 to-teal-100 text-lg font-bold text-emerald-600">
              {alternative.name[0]}
            </div>
          )}

          {/* Content */}
          <div className="min-w-0 flex-1">
            <h4 className="truncate font-medium text-gray-900 group-hover:text-emerald-600">
              {alternative.name}
            </h4>
            {alternative.replaces && alternative.replaces.length > 0 && (
              <p className="truncate text-xs text-gray-500">
                Replaces {alternative.replaces.map((r) => r.name).join(", ")}
              </p>
            )}
          </div>

          {/* Stars */}
          {alternative.stars && (
            <span className="flex items-center gap-1 text-sm text-gray-500">
              <svg className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {formatStars(alternative.stars)}
            </span>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/alternatives/tool/${alternative.slug}`} className="group block">
      <div className="relative h-full rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-1">
        {/* Featured badge */}
        {alternative.isFeatured && (
          <div className="absolute -top-3 right-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-xs font-semibold text-white shadow-sm">
              ⭐ Featured
            </span>
          </div>
        )}

        {/* Header: Logo + Name + Replaces */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Logo */}
            {alternative.logo ? (
              <img
                src={alternative.logo}
                alt={alternative.name}
                className="h-12 w-12 shrink-0 rounded-xl object-contain bg-gray-50 p-1"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 text-xl font-bold text-emerald-600">
                {alternative.name[0]}
              </div>
            )}

            {/* Name */}
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
                {alternative.name}
              </h3>
              {alternative.replaces && alternative.replaces.length > 0 && (
                <p className="truncate text-sm text-gray-500">
                  Replaces{" "}
                  <span className="font-medium text-gray-700">
                    {alternative.replaces.slice(0, 2).map((r) => r.name).join(", ")}
                  </span>
                  {alternative.replaces.length > 2 && (
                    <span className="text-gray-400"> +{alternative.replaces.length - 2}</span>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Verified badge */}
          {alternative.isVerified && (
            <span className="shrink-0" title="Verified">
              <svg className="h-5 w-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </span>
          )}
        </div>

        {/* Tagline */}
        {alternative.tagline && (
          <p className="mt-3 text-sm text-gray-600 line-clamp-2">
            {alternative.tagline}
          </p>
        )}

        {/* Stats Row */}
        <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
          {/* Stars */}
          {alternative.stars !== null && (
            <span className="flex items-center gap-1" title={`${alternative.stars?.toLocaleString()} stars`}>
              <svg className="h-4 w-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-medium">{formatStars(alternative.stars)}</span>
            </span>
          )}

          {/* License */}
          {alternative.license && (
            <span className="flex items-center gap-1" title={alternative.license}>
              <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>{alternative.license}</span>
            </span>
          )}

          {/* Pricing */}
          {pricingConfig && (
            <span className={`flex items-center gap-1 ${pricingConfig.color}`}>
              {pricingConfig.icon} {pricingConfig.label}
            </span>
          )}
        </div>

        {/* Platform badges */}
        {alternative.platforms && alternative.platforms.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {alternative.platforms.slice(0, 5).map((platform) => (
              <span
                key={platform}
                className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600"
              >
                {PLATFORM_ICONS[platform] || "📦"} {platform}
              </span>
            ))}
            {alternative.platforms.length > 5 && (
              <span className="text-xs text-gray-400">
                +{alternative.platforms.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Language tags */}
        {alternative.languages && alternative.languages.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {alternative.languages.slice(0, 4).map((lang) => (
              <span
                key={lang}
                className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-600"
              >
                {lang}
              </span>
            ))}
            {alternative.languages.length > 4 && (
              <span className="text-xs text-gray-400">
                +{alternative.languages.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Footer: Category + Good First Issues */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs">
          <span className="text-gray-500">
            {alternative.toolCategory?.name || alternative.domain.name}
          </span>

          {alternative.project?.hasGoodFirstIssues && alternative.project.goodFirstIssueCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-green-700 font-medium">
              🎯 {alternative.project.goodFirstIssueCount} GFI
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function AlternativeCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <div className="flex items-start gap-3">
        <div className="h-12 w-12 animate-pulse rounded-xl bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
          <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
        </div>
      </div>
      <div className="mt-3 space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-3 flex gap-4">
        <div className="h-4 w-16 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-20 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-3 flex gap-1.5">
        <div className="h-6 w-16 animate-pulse rounded-md bg-gray-200" />
        <div className="h-6 w-20 animate-pulse rounded-md bg-gray-200" />
        <div className="h-6 w-16 animate-pulse rounded-md bg-gray-200" />
      </div>
      <div className="mt-4 flex justify-between border-t border-gray-100 pt-3">
        <div className="h-3 w-24 animate-pulse rounded bg-gray-200" />
        <div className="h-5 w-16 animate-pulse rounded-full bg-gray-200" />
      </div>
    </div>
  );
}
