"use client";

import Link from "next/link";

interface CategoryCardProps {
  category: {
    slug: string;
    name: string;
    icon: string | null;
    description: string | null;
    alternativeCount: number;
    domains: {
      name: string;
      slug: string;
    }[];
  };
}

export function CategoryCard({ category }: CategoryCardProps) {
  const domainNames = category.domains.slice(0, 4).map((d) => d.name);
  const hasMore = category.domains.length > 4;

  return (
    <Link href={`/alternatives/${category.slug}`} className="group block">
      <div className="relative h-full rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-emerald-300 hover:shadow-lg hover:-translate-y-1">
        {/* Icon */}
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 text-3xl">
          {category.icon || "📦"}
        </div>

        {/* Name */}
        <h3 className="mt-4 text-lg font-semibold text-gray-900 group-hover:text-emerald-600 transition-colors">
          {category.name}
        </h3>

        {/* Description */}
        {category.description && (
          <p className="mt-2 text-sm text-gray-600 line-clamp-2">
            {category.description}
          </p>
        )}

        {/* Domain preview */}
        <div className="mt-3 text-sm text-gray-500">
          {domainNames.join(", ")}
          {hasMore && `, +${category.domains.length - 4} more`}
        </div>

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
          <span className="text-sm font-medium text-emerald-600">
            {category.alternativeCount} alternatives
          </span>
          <span className="text-gray-400 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}

export function CategoryCardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="h-14 w-14 animate-pulse rounded-xl bg-gray-200" />
      <div className="mt-4 h-6 w-32 animate-pulse rounded bg-gray-200" />
      <div className="mt-2 space-y-2">
        <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-3 h-4 w-48 animate-pulse rounded bg-gray-200" />
      <div className="mt-4 flex justify-between border-t border-gray-100 pt-4">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-4 animate-pulse rounded bg-gray-200" />
      </div>
    </div>
  );
}
