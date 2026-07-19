"use client";

/**
 * Alternative Toolbar
 *
 * Horizontal filter bar for the Alternatives explorer.
 * - Inline: License, Pricing
 * - "Advanced" popover: Platform + Featured-only
 * - Sort (sortBy/sortOrder) + Cards/Table view toggle
 * All state lives in the URL.
 */

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, LayoutGrid, Table2 } from "lucide-react";
import {
  LICENSE_FILTER_OPTIONS,
  PRICING_FILTER_OPTIONS,
  PLATFORM_FILTER_OPTIONS,
  ALTERNATIVES_SORT_OPTIONS,
} from "@/lib/types/alternatives";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function AlternativeToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const license = searchParams.get("license") || "all";
  const pricing = searchParams.get("pricingModel") || "all";
  const platform = searchParams.get("platform") || "all";
  const featured = searchParams.get("featured") === "true";
  const sortBy = searchParams.get("sortBy") || "stars";
  const sortOrder = searchParams.get("sortOrder") || "desc";
  const view = searchParams.get("view") === "table" ? "table" : "cards";

  const push = (mut: (p: URLSearchParams) => void, resetPage = true) => {
    const p = new URLSearchParams(searchParams.toString());
    mut(p);
    if (resetPage) p.set("page", "1");
    router.push(`/alternatives?${p.toString()}`);
  };
  const setParam = (key: string, value: string | null) =>
    push((p) => (value ? p.set(key, value) : p.delete(key)));

  const advancedActive = platform !== "all" || featured;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3">
      {/* License */}
      <Select value={license} onValueChange={(v) => setParam("license", v === "all" ? null : v)}>
        <SelectTrigger className="w-40" size="sm">
          <SelectValue placeholder="License" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any license</SelectItem>
          {LICENSE_FILTER_OPTIONS.map((l) => (
            <SelectItem key={l.value} value={l.value}>
              {l.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Pricing */}
      <Select value={pricing} onValueChange={(v) => setParam("pricingModel", v === "all" ? null : v)}>
        <SelectTrigger className="w-40" size="sm">
          <SelectValue placeholder="Pricing" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any pricing</SelectItem>
          {PRICING_FILTER_OPTIONS.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.icon} {p.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Advanced */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant={advancedActive ? "default" : "outline"} size="sm" className="gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Advanced
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Platform</p>
            <Select value={platform} onValueChange={(v) => setParam("platform", v === "all" ? null : v)}>
              <SelectTrigger className="w-full" size="sm">
                <SelectValue placeholder="Any platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any platform</SelectItem>
                {PLATFORM_FILTER_OPTIONS.map((pl) => (
                  <SelectItem key={pl.value} value={pl.value}>
                    {pl.icon} {pl.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox
              checked={featured}
              onCheckedChange={(c) => setParam("featured", c ? "true" : null)}
            />
            Featured only
          </label>

          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() =>
              push((p) => {
                p.delete("platform");
                p.delete("featured");
              })
            }
          >
            Clear advanced filters
          </Button>
        </PopoverContent>
      </Popover>

      {/* Right side: sort + view */}
      <div className="ml-auto flex items-center gap-2">
        <Select
          value={`${sortBy}-${sortOrder}`}
          onValueChange={(v) => {
            const [s, o] = v.split("-");
            push((p) => {
              p.set("sortBy", s);
              p.set("sortOrder", o);
            });
          }}
        >
          <SelectTrigger className="w-48" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ALTERNATIVES_SORT_OPTIONS.map((o, i) => (
              <SelectItem key={`${o.value}-${o.order}-${i}`} value={`${o.value}-${o.order}`}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center rounded-md border p-0.5">
          <ViewButton
            active={view === "cards"}
            label="Cards"
            icon={<LayoutGrid className="h-4 w-4" />}
            onClick={() => push((p) => p.delete("view"), false)}
          />
          <ViewButton
            active={view === "table"}
            label="Table"
            icon={<Table2 className="h-4 w-4" />}
            onClick={() => push((p) => p.set("view", "table"), false)}
          />
        </div>
      </div>
    </div>
  );
}

function ViewButton({
  active,
  label,
  icon,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-1.5 rounded px-2.5 py-1 text-sm font-medium transition-colors",
        active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
