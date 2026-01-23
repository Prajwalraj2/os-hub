"use client";

/**
 * ProjectFilters Component
 * ========================
 * 
 * Filter sidebar/panel for the Explore page.
 * Includes:
 * - Language filter
 * - Stars range filter
 * - Program filter (GSoC, Hacktoberfest, etc.)
 * - Health grade filter
 * - Good first issues toggle
 * - Activity filter
 * - Clear all button
 */

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  POPULAR_LANGUAGES,
  STARS_PRESETS,
  HEALTH_GRADES,
} from "@/lib/types/project";
import { ProgramListItem } from "@/lib/types/program";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

interface ProjectFiltersProps {
  onFiltersChange?: () => void;
}

export function ProjectFilters({ onFiltersChange }: ProjectFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Programs data for filter dropdown
  const [programs, setPrograms] = useState<ProgramListItem[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);

  // Current filter values from URL
  const currentLanguage = searchParams.get("language") || "";
  const currentMinStars = searchParams.get("minStars") || "";
  const currentProgramSlug = searchParams.get("programSlug") || "";
  const currentHealthGrade = searchParams.get("healthGrade") || "";
  const currentHasGoodFirstIssues = searchParams.get("hasGoodFirstIssues") === "true";

  // Fetch programs for the filter dropdown
  useEffect(() => {
    async function fetchPrograms() {
      try {
        const res = await fetch("/api/programs?limit=50");
        const data = await res.json();
        if (data.success) {
          setPrograms(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch programs:", error);
      } finally {
        setLoadingPrograms(false);
      }
    }
    fetchPrograms();
  }, []);

  // Update URL with new filter
  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1"); // Reset to first page
    router.push(`/explore?${params.toString()}`);
    onFiltersChange?.();
  };

  // Clear all filters
  const clearAllFilters = () => {
    router.push("/explore");
    onFiltersChange?.();
  };

  // Check if any filters are active
  const hasActiveFilters = currentLanguage || currentMinStars || currentProgramSlug || currentHealthGrade || currentHasGoodFirstIssues;

  return (
    <div className="space-y-6">
      {/* Header with Clear All */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* PROGRAM FILTER */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          🏆 Program
        </label>
        <Select
          value={currentProgramSlug}
          onValueChange={(value) => updateFilter("programSlug", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All Programs" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Programs</SelectItem>
            {loadingPrograms ? (
              <SelectItem value="loading" disabled>Loading...</SelectItem>
            ) : (
              programs.map((program) => (
                <SelectItem key={program.slug} value={program.slug}>
                  <span className="flex items-center gap-2">
                    {program.shortName || program.name}
                  </span>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        <p className="mt-1 text-xs text-gray-500">
          Filter by GSoC, Hacktoberfest, etc.
        </p>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* LANGUAGE FILTER */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          📝 Language
        </label>
        <Select
          value={currentLanguage}
          onValueChange={(value) => updateFilter("language", value === "all" ? null : value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All Languages" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Languages</SelectItem>
            {POPULAR_LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {lang}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* STARS FILTER */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          ⭐ Minimum Stars
        </label>
        <div className="flex flex-wrap gap-2">
          {STARS_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => updateFilter("minStars", preset.min ? preset.min.toString() : null)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                (preset.min?.toString() || "") === currentMinStars
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* HEALTH GRADE FILTER */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          💚 Health Grade
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => updateFilter("healthGrade", null)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              !currentHealthGrade
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Any
          </button>
          {Object.entries(HEALTH_GRADES).slice(0, 5).map(([grade, config]) => (
            <button
              key={grade}
              onClick={() => updateFilter("healthGrade", grade)}
              className={`rounded-lg px-3 py-1.5 text-sm font-bold transition-colors ${
                currentHealthGrade === grade
                  ? `${config.bgColor} ${config.color} ring-2 ring-offset-1`
                  : `${config.bgColor} ${config.color} opacity-70 hover:opacity-100`
              }`}
            >
              {grade}
            </button>
          ))}
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* GOOD FIRST ISSUES TOGGLE */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      <div className="flex items-center space-x-3">
        <Checkbox
          id="goodFirstIssues"
          checked={currentHasGoodFirstIssues}
          onCheckedChange={(checked) =>
            updateFilter("hasGoodFirstIssues", checked ? "true" : null)
          }
        />
        <label
          htmlFor="goodFirstIssues"
          className="text-sm font-medium text-gray-700 cursor-pointer"
        >
          🎯 Has Good First Issues
        </label>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ACTIVE FILTERS SUMMARY */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {hasActiveFilters && (
        <div className="border-t border-gray-200 pt-4">
          <p className="mb-2 text-sm font-medium text-gray-700">Active Filters:</p>
          <div className="flex flex-wrap gap-2">
            {currentLanguage && (
              <Badge variant="secondary" className="gap-1">
                {currentLanguage}
                <button
                  onClick={() => updateFilter("language", null)}
                  className="ml-1 hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            )}
            {currentMinStars && (
              <Badge variant="secondary" className="gap-1">
                ⭐ {currentMinStars}+
                <button
                  onClick={() => updateFilter("minStars", null)}
                  className="ml-1 hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            )}
            {currentProgramSlug && (
              <Badge variant="secondary" className="gap-1">
                🏆 {programs.find(p => p.slug === currentProgramSlug)?.shortName || currentProgramSlug}
                <button
                  onClick={() => updateFilter("programSlug", null)}
                  className="ml-1 hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            )}
            {currentHealthGrade && (
              <Badge variant="secondary" className="gap-1">
                💚 {currentHealthGrade}
                <button
                  onClick={() => updateFilter("healthGrade", null)}
                  className="ml-1 hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            )}
            {currentHasGoodFirstIssues && (
              <Badge variant="secondary" className="gap-1">
                🎯 Good First Issues
                <button
                  onClick={() => updateFilter("hasGoodFirstIssues", null)}
                  className="ml-1 hover:text-red-500"
                >
                  ×
                </button>
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Mobile filter drawer trigger
export function MobileFilterButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 lg:hidden"
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
      Filters
    </button>
  );
}

