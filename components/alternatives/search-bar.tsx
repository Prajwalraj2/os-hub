"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface SearchBarProps {
  defaultValue?: string;
  placeholder?: string;
  onSearch?: (query: string) => void;
  showPopular?: boolean;
  popularSearches?: string[];
  className?: string;
}

const DEFAULT_POPULAR_SEARCHES = [
  "Notion",
  "Slack",
  "Figma",
  "Postman",
  "ChatGPT",
  "Firebase",
];

export function SearchBar({
  defaultValue = "",
  placeholder = "Search for a tool to replace... e.g., Figma, Slack, Notion",
  onSearch,
  showPopular = true,
  popularSearches = DEFAULT_POPULAR_SEARCHES,
  className = "",
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      if (onSearch) {
        onSearch(query.trim());
      } else {
        router.push(`/alternatives/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  const handlePopularClick = (term: string) => {
    setQuery(term);
    if (onSearch) {
      onSearch(term);
    } else {
      router.push(`/alternatives/search?q=${encodeURIComponent(term)}`);
    }
  };

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <svg
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border-0 bg-white/95 py-3.5 pl-12 pr-4 text-gray-900 shadow-lg backdrop-blur-sm placeholder:text-gray-500 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-white px-6 py-3.5 font-semibold text-emerald-600 shadow-lg transition-all hover:bg-emerald-50 hover:shadow-xl"
          >
            Search
          </button>
        </div>
      </form>

      {/* Popular searches */}
      {showPopular && popularSearches.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-white/70">Popular:</span>
          {popularSearches.map((term) => (
            <button
              key={term}
              onClick={() => handlePopularClick(term)}
              className="rounded-full bg-white/20 px-3 py-1 text-sm text-white backdrop-blur-sm transition-all hover:bg-white/30"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SearchBarCompact({
  defaultValue = "",
  placeholder = "Search alternatives...",
  onSearch,
  className = "",
}: Omit<SearchBarProps, "showPopular" | "popularSearches">) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      if (onSearch) {
        onSearch(query.trim());
      } else {
        router.push(`/alternatives/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
        />
      </div>
    </form>
  );
}
