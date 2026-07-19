"use client";

/**
 * Program Toolbar
 *
 * Horizontal filter bar for the Programs listing (filter-first — no category
 * tree). Inline: Status, Category, Stipend. Advanced popover: Experience +
 * Featured. Plus Sort. All state lives in the URL.
 */

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import { CATEGORY_CONFIG, EXPERIENCE_CONFIG } from "@/lib/types/program";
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

const STATUS_OPTIONS = [
  { value: "open", label: "🟢 Open" },
  { value: "upcoming", label: "🔵 Upcoming" },
  { value: "ongoing", label: "🟡 In progress" },
  { value: "closed", label: "⚪ Closed" },
];

const SORT_OPTIONS = [
  { value: "displayOrder-asc", label: "Recommended" },
  { value: "applicationCloseDate-asc", label: "Deadline (soonest)" },
  { value: "name-asc", label: "Name (A–Z)" },
];

export function ProgramToolbar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const status = searchParams.get("status") || "all";
  const category = searchParams.get("category") || "all";
  const isPaid = searchParams.get("isPaid") || "all";
  const experienceLevel = searchParams.get("experienceLevel") || "all";
  const featured = searchParams.get("featured") === "true";
  const sortBy = searchParams.get("sortBy") || "displayOrder";
  const sortOrder = searchParams.get("sortOrder") || "asc";

  const push = (mut: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(searchParams.toString());
    mut(p);
    p.set("page", "1");
    router.push(`/programs?${p.toString()}`);
  };
  const setParam = (key: string, value: string | null) =>
    push((p) => (value ? p.set(key, value) : p.delete(key)));

  const advancedActive = experienceLevel !== "all" || featured;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3">
      {/* Status */}
      <Select value={status} onValueChange={(v) => setParam("status", v === "all" ? null : v)}>
        <SelectTrigger className="w-40" size="sm">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any status</SelectItem>
          {STATUS_OPTIONS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Category */}
      <Select value={category} onValueChange={(v) => setParam("category", v === "all" ? null : v)}>
        <SelectTrigger className="w-44" size="sm">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any category</SelectItem>
          {Object.entries(CATEGORY_CONFIG).map(([key, c]) => (
            <SelectItem key={key} value={key}>
              {c.icon} {c.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Stipend */}
      <Select value={isPaid} onValueChange={(v) => setParam("isPaid", v === "all" ? null : v)}>
        <SelectTrigger className="w-32" size="sm">
          <SelectValue placeholder="Stipend" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any stipend</SelectItem>
          <SelectItem value="true">💰 Paid</SelectItem>
          <SelectItem value="false">Free</SelectItem>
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
            <p className="text-sm font-medium">Experience level</p>
            <Select
              value={experienceLevel}
              onValueChange={(v) => setParam("experienceLevel", v === "all" ? null : v)}
            >
              <SelectTrigger className="w-full" size="sm">
                <SelectValue placeholder="Any level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any level</SelectItem>
                {Object.entries(EXPERIENCE_CONFIG).map(([key, c]) => (
                  <SelectItem key={key} value={key}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox checked={featured} onCheckedChange={(c) => setParam("featured", c ? "true" : null)} />
            Featured only
          </label>

          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() =>
              push((p) => {
                p.delete("experienceLevel");
                p.delete("featured");
              })
            }
          >
            Clear advanced filters
          </Button>
        </PopoverContent>
      </Popover>

      {/* Sort */}
      <div className="ml-auto">
        <Select
          value={`${sortBy}-${sortOrder}`}
          onValueChange={(v) => {
            const idx = v.lastIndexOf("-");
            const s = v.slice(0, idx);
            const o = v.slice(idx + 1);
            push((p) => {
              p.set("sortBy", s);
              p.set("sortOrder", o);
            });
          }}
        >
          <SelectTrigger className="w-52" size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
