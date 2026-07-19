"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

interface ToolCategoryChipProps {
  toolCategory: {
    slug: string;
    name: string;
    icon: string | null;
    alternativeCount: number;
  };
  categorySlug: string;
  domainSlug: string;
  isActive?: boolean;
}

export function ToolCategoryChip({
  toolCategory,
  categorySlug,
  domainSlug,
  isActive = false,
}: ToolCategoryChipProps) {
  return (
    <Link
      href={`/alternatives/${categorySlug}/${domainSlug}/${toolCategory.slug}`}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap",
        isActive
          ? "bg-emerald-600 text-white shadow-sm"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      )}
    >
      {toolCategory.icon && <span>{toolCategory.icon}</span>}
      <span>{toolCategory.name}</span>
      <span
        className={cn(
          "rounded-full px-1.5 py-0.5 text-xs",
          isActive ? "bg-emerald-500" : "bg-gray-200"
        )}
      >
        {toolCategory.alternativeCount}
      </span>
    </Link>
  );
}

interface ToolCategoryChipsProps {
  toolCategories: {
    slug: string;
    name: string;
    icon: string | null;
    alternativeCount: number;
  }[];
  categorySlug: string;
  domainSlug: string;
  activeToolCategorySlug?: string;
  totalAlternatives?: number;
}

export function ToolCategoryChips({
  toolCategories,
  categorySlug,
  domainSlug,
  activeToolCategorySlug,
  totalAlternatives,
}: ToolCategoryChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* All button */}
      <Link
        href={`/alternatives/${categorySlug}/${domainSlug}`}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap",
          !activeToolCategorySlug
            ? "bg-emerald-600 text-white shadow-sm"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        )}
      >
        <span>All</span>
        {totalAlternatives !== undefined && (
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 text-xs",
              !activeToolCategorySlug ? "bg-emerald-500" : "bg-gray-200"
            )}
          >
            {totalAlternatives}
          </span>
        )}
      </Link>

      {/* Tool category chips */}
      {toolCategories.map((tc) => (
        <ToolCategoryChip
          key={tc.slug}
          toolCategory={tc}
          categorySlug={categorySlug}
          domainSlug={domainSlug}
          isActive={tc.slug === activeToolCategorySlug}
        />
      ))}
    </div>
  );
}

export function ToolCategoryChipsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-10 w-28 animate-pulse rounded-lg bg-gray-200"
        />
      ))}
    </div>
  );
}
