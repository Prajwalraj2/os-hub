"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface DomainChipProps {
  domain: {
    slug: string;
    name: string;
    icon: string | null;
    alternativeCount: number;
  };
  categorySlug: string;
  isActive?: boolean;
}

export function DomainChip({ domain, categorySlug, isActive = false }: DomainChipProps) {
  return (
    <Link
      href={`/alternatives/${categorySlug}/${domain.slug}`}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all whitespace-nowrap",
        isActive
          ? "bg-emerald-600 text-white shadow-sm"
          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
      )}
    >
      {domain.icon && <span>{domain.icon}</span>}
      <span>{domain.name}</span>
      <span
        className={cn(
          "rounded-full px-1.5 py-0.5 text-xs",
          isActive ? "bg-emerald-500" : "bg-gray-200"
        )}
      >
        {domain.alternativeCount}
      </span>
    </Link>
  );
}

interface DomainChipsProps {
  domains: {
    slug: string;
    name: string;
    icon: string | null;
    alternativeCount: number;
  }[];
  categorySlug: string;
  activeDomainSlug?: string;
}

export function DomainChips({ domains, categorySlug, activeDomainSlug }: DomainChipsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {domains.map((domain) => (
        <DomainChip
          key={domain.slug}
          domain={domain}
          categorySlug={categorySlug}
          isActive={domain.slug === activeDomainSlug}
        />
      ))}
    </div>
  );
}

export function DomainChipsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-10 w-32 animate-pulse rounded-lg bg-gray-200"
        />
      ))}
    </div>
  );
}
