"use client";

/**
 * Program Card
 *
 * Deadline/stipend-focused card for the Programs listing. Theme-aware, with
 * dark-safe status pills. Links to the program detail page.
 */

import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ProgramListItem,
  CATEGORY_CONFIG,
  EXPERIENCE_CONFIG,
} from "@/lib/types/program";

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  open: { label: "Applications open", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  upcoming: { label: "Coming soon", className: "bg-sky-500/10 text-sky-600 dark:text-sky-400" },
  ongoing: { label: "In progress", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  closed: { label: "Closed", className: "bg-muted text-muted-foreground" },
};

function formatDate(dateStr: string | null) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function ProgramCard({ program }: { program: ProgramListItem }) {
  const status = STATUS_STYLE[program.status] || STATUS_STYLE.closed;
  const experience = program.experienceLevel ? EXPERIENCE_CONFIG[program.experienceLevel] : null;
  const category = CATEGORY_CONFIG[program.category];

  const stipend =
    program.isPaid && program.stipendMin && program.stipendMax
      ? `${program.stipendCurrency || "USD"} ${program.stipendMin.toLocaleString()}–${program.stipendMax.toLocaleString()}`
      : program.isPaid
        ? "Paid"
        : null;

  return (
    <Link href={`/programs/${program.slug}`} className="group block">
      <div className="relative flex h-full flex-col rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5">
        {program.isFeatured && (
          <span className="absolute -top-2.5 right-4 inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
            ⭐ Featured
          </span>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-xl"
              style={{ backgroundColor: program.primaryColor ? `${program.primaryColor}18` : undefined }}
            >
              {program.logo ? (
                <img src={program.logo} alt={program.name} className="h-7 w-7 object-contain" />
              ) : (
                <span>{category?.icon || "🚀"}</span>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-card-foreground transition-colors group-hover:text-primary">
                {program.shortName || program.name}
              </h3>
              <p className="truncate text-sm text-muted-foreground">by {program.organizationName}</p>
            </div>
          </div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}>
            {status.label}
          </span>
        </div>

        {/* Tagline */}
        {program.tagline && (
          <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{program.tagline}</p>
        )}

        {/* Meta chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {category && (
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {category.icon} {category.label}
            </span>
          )}
          {experience && (
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-foreground">{experience.label}</span>
          )}
          {program.durationWeeks && (
            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {program.durationWeeks} weeks
            </span>
          )}
        </div>

        {/* Key info */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {stipend && (
            <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">💰 {stipend}</span>
          )}
          {program.isRemote && <span>🌍 Remote</span>}
          {program.typicalMonths && <span>📅 {program.typicalMonths}</span>}
        </div>

        {/* Footer: perks + deadline */}
        <div className="mt-auto flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
          {program.providesMentorship && <span title="Mentorship">🧑‍🏫</span>}
          {program.providesCertificate && <span title="Certificate">📜</span>}
          {program.providesSwag && <span title="Swag">🎁</span>}
          {program.isStudentOnly && <span title="Students only">🎓</span>}
          {program.applicationCloseDate && program.status === "open" && (
            <span className="ml-auto font-medium text-amber-600 dark:text-amber-400">
              Apply by {formatDate(program.applicationCloseDate)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProgramCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="flex items-start gap-3">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div className="flex-1">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-2 h-4 w-24" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="mt-4 h-9 w-full" />
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-6 w-24 rounded-md" />
        <Skeleton className="h-6 w-20 rounded-md" />
      </div>
    </div>
  );
}
