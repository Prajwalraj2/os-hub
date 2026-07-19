"use client";

/**
 * ResourceDirectory
 *
 * Shared, theme-aware directory layout used by the simple table sections
 * (Communities, Blogs, Company Portals): heading + search + optional filters +
 * a themed table with loading/empty states and a count. Pages build `rows` from
 * their data using the exported cell helpers.
 */

import { ExternalLink, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export type DirRow = { id: string; cells: React.ReactNode[] };

export function ResourceDirectory({
  title,
  subtitle,
  search,
  onSearchChange,
  searchPlaceholder,
  filters,
  loading,
  columns,
  rows,
  emptyText,
  count,
}: {
  title: string;
  subtitle: string;
  search: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder: string;
  filters?: React.ReactNode;
  loading: boolean;
  columns: string[];
  rows: DirRow[];
  emptyText: string;
  count: string;
}) {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {/* Toolbar */}
      <div className="mb-5 flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-xs sm:flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
        {filters}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border bg-card py-16">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-xl border bg-card py-16 text-center">
          <div className="text-5xl">🔍</div>
          <p className="mt-3 text-sm text-muted-foreground">{emptyText}</p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border bg-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    {columns.map((c) => (
                      <th
                        key={c}
                        className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.id} className="transition-colors hover:bg-muted/50">
                      {r.cells.map((cell, i) => (
                        <td key={i} className="px-5 py-4 align-middle">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">{count}</p>
        </>
      )}
    </div>
  );
}

/* ── cell helpers ───────────────────────────────────────────────────────── */

export function DirName({
  logo,
  name,
  subtitle,
}: {
  logo?: string | null;
  name: string;
  subtitle?: string | null;
}) {
  return (
    <div className="flex items-center gap-3">
      {logo ? (
        <img src={logo} alt="" className="h-10 w-10 shrink-0 rounded-lg border bg-background object-contain p-1" />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-lg font-bold text-primary">
          {name.charAt(0)}
        </div>
      )}
      <div className="min-w-0">
        <p className="font-medium text-foreground">{name}</p>
        {subtitle && <p className="line-clamp-1 max-w-xs text-sm text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}

export function DirLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
    >
      {label}
      <ExternalLink className="h-3.5 w-3.5" />
    </a>
  );
}

export function DirBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
      {children}
    </span>
  );
}

export function DirText({ text }: { text?: string | null }) {
  return <p className="line-clamp-2 max-w-md text-muted-foreground">{text || "—"}</p>;
}
