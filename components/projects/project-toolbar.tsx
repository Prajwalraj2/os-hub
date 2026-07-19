"use client";

/**
 * Project Toolbar
 *
 * Horizontal filter bar for the explorer (replaces the left filter panel).
 * - Inline basics: Language, Stars, Good first issues
 * - "Advanced" popover: Health grade (+ Clear all)
 * - Sort + Cards/Table view toggle
 * All state lives in the URL. (No Program filter.)
 */

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, LayoutGrid, Table2 } from "lucide-react";
import {
  POPULAR_LANGUAGES,
  STARS_PRESETS,
  HEALTH_GRADES,
  SORT_OPTIONS,
} from "@/lib/types/project";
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

export function ProjectToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const language = searchParams.get("language") || "all";
  const minStars = searchParams.get("minStars") || "0";
  const gfi = searchParams.get("hasGoodFirstIssues") === "true";
  const healthGrade = searchParams.get("healthGrade") || "all";
  const sort = searchParams.get("sort") || "stars";
  const order = searchParams.get("order") || "desc";
  const view = searchParams.get("view") === "table" ? "table" : "cards";

  const push = (mut: (p: URLSearchParams) => void, resetPage = true) => {
    const p = new URLSearchParams(searchParams.toString());
    mut(p);
    if (resetPage) p.set("page", "1");
    router.push(`/explore?${p.toString()}`);
  };

  const setParam = (key: string, value: string | null) =>
    push((p) => (value ? p.set(key, value) : p.delete(key)));

  const advancedActive = healthGrade !== "all";

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3">
      {/* Language */}
      <Select
        value={language}
        onValueChange={(v) => setParam("language", v === "all" ? null : v)}
      >
        <SelectTrigger className="w-40" size="sm">
          <SelectValue placeholder="Language" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All languages</SelectItem>
          {POPULAR_LANGUAGES.map((l) => (
            <SelectItem key={l} value={l}>
              {l}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Stars */}
      <Select
        value={minStars}
        onValueChange={(v) => setParam("minStars", v === "0" ? null : v)}
      >
        <SelectTrigger className="w-32" size="sm">
          <SelectValue placeholder="Stars" />
        </SelectTrigger>
        <SelectContent>
          {STARS_PRESETS.map((s) => (
            <SelectItem key={s.label} value={s.min ? String(s.min) : "0"}>
              {s.min ? `${s.label} stars` : "Any stars"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Good first issues */}
      <label className="flex cursor-pointer items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm text-foreground">
        <Checkbox
          checked={gfi}
          onCheckedChange={(c) => setParam("hasGoodFirstIssues", c ? "true" : null)}
        />
        Good first issues
      </label>

      {/* Advanced */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant={advancedActive ? "default" : "outline"} size="sm" className="gap-2">
            <SlidersHorizontal className="h-4 w-4" />
            Advanced
            {advancedActive && (
              <span className="ml-0.5 rounded-full bg-background/20 px-1.5 text-xs">1</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-64 space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Health grade</p>
            <Select
              value={healthGrade}
              onValueChange={(v) => setParam("healthGrade", v === "all" ? null : v)}
            >
              <SelectTrigger className="w-full" size="sm">
                <SelectValue placeholder="Any health" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any health</SelectItem>
                {Object.keys(HEALTH_GRADES).map((g) => (
                  <SelectItem key={g} value={g}>
                    {g}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => push((p) => p.delete("healthGrade"))}
          >
            Clear advanced filters
          </Button>
        </PopoverContent>
      </Popover>

      {/* Right side: sort + view */}
      <div className="ml-auto flex items-center gap-2">
        <Select
          value={`${sort}-${order}`}
          onValueChange={(v) => {
            const [s, o] = v.split("-");
            push((p) => {
              p.set("sort", s);
              p.set("order", o);
            });
          }}
        >
          <SelectTrigger className="w-52" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o, i) => (
              <SelectItem key={`${o.value}-${o.order}-${i}`} value={`${o.value}-${o.order}`}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* View toggle */}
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
        active
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
