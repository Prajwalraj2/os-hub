"use client";

/**
 * Good First Issues Feed
 * 
 * ═══════════════════════════════════════════════════════════════════
 * A dedicated page for discovering beginner-friendly issues with
 * powerful filtering options.
 * ═══════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  Search, 
  Filter, 
  ExternalLink, 
  MessageSquare, 
  Clock,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  X,
  Tag,
  Code2,
  Star,
  SlidersHorizontal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Issue {
  id: string;
  title: string;
  url: string;
  labels: string[];
  comments: number;
  githubCreatedAt: string;
  state: string;
  project: {
    id: string;
    fullName: string;
    owner: string;
    name: string;
    avatarUrl: string | null;
    language: string | null;
    stars: number;
  };
}

interface LabelOption {
  label: string;
  count: number;
}

interface LanguageOption {
  language: string;
  count: number;
}

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Label color mapping for common labels
const labelColors: Record<string, string> = {
  "good first issue": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200",
  "help wanted": "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200",
  "bug": "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200",
  "enhancement": "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200",
  "documentation": "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-200",
  "beginner": "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200",
  "easy": "bg-teal-500/10 text-teal-700 dark:text-teal-400 border-teal-200",
};

function getLabelColor(label: string): string {
  const key = label.toLowerCase();
  return labelColors[key] || "bg-muted text-foreground border";
}

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  
  // Filter states
  const [search, setSearch] = useState("");
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState("created");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  
  // Filter options
  const [labels, setLabels] = useState<LabelOption[]>([]);
  const [languages, setLanguages] = useState<LanguageOption[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Fetch filter options
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [labelsRes, languagesRes] = await Promise.all([
          fetch("/api/issues/labels"),
          fetch("/api/issues/languages"),
        ]);
        
        if (labelsRes.ok) {
          const labelsData = await labelsRes.json();
          setLabels(labelsData.data || []);
        }
        
        if (languagesRes.ok) {
          const languagesData = await languagesRes.json();
          setLanguages(languagesData.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch filters:", error);
      }
    };
    
    fetchFilters();
  }, []);

  // Fetch issues
  const fetchIssues = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        state: "open",
        sort: sortBy,
        order: sortOrder,
        page: page.toString(),
        limit: "20",
      });
      
      if (search) params.set("search", search);
      if (selectedLabel) params.set("label", selectedLabel);
      
      const response = await fetch(`/api/issues?${params}`);
      if (response.ok) {
        const data = await response.json();
        
        // Filter by language on client side (API might not support it directly)
        let filteredIssues = data.data || [];
        if (selectedLanguage) {
          filteredIssues = filteredIssues.filter(
            (issue: Issue) => issue.project.language === selectedLanguage
          );
        }
        
        setIssues(filteredIssues);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Failed to fetch issues:", error);
    } finally {
      setLoading(false);
    }
  }, [search, selectedLabel, selectedLanguage, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchIssues();
  }, [fetchIssues]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1); // Reset to first page on search
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const clearFilters = () => {
    setSearch("");
    setSelectedLabel(null);
    setSelectedLanguage(null);
    setSortBy("created");
    setSortOrder("desc");
    setPage(1);
  };

  const hasActiveFilters = search || selectedLabel || selectedLanguage;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good First Issues
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Find beginner-friendly issues to start contributing
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={cn(showFilters && "bg-muted")}
          >
            <SlidersHorizontal className="h-4 w-4 mr-2" />
            Filters
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                {[search, selectedLabel, selectedLanguage].filter(Boolean).length}
              </Badge>
            )}
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={fetchIssues}
            disabled={loading}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search issues..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-card"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-muted-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card rounded-xl border p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </h3>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear all
              </Button>
            )}
          </div>

          {/* Language Filter */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Code2 className="h-4 w-4" />
              Language
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {languages.slice(0, 12).map(({ language, count }) => (
                <button
                  key={language}
                  onClick={() => setSelectedLanguage(
                    selectedLanguage === language ? null : language
                  )}
                  className={cn(
                    "px-3 py-1.5 text-sm rounded-lg border transition-colors",
                    selectedLanguage === language
                      ? "bg-gray-900 text-white border-foreground"
                      : "bg-card text-foreground border hover:border"
                  )}
                >
                  {language}
                  <span className="ml-1.5 text-xs opacity-70">({count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Label Filter */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Label
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {labels.slice(0, 10).map(({ label, count }) => (
                <button
                  key={label}
                  onClick={() => setSelectedLabel(
                    selectedLabel === label ? null : label
                  )}
                  className={cn(
                    "px-3 py-1.5 text-sm rounded-lg border transition-colors",
                    selectedLabel === label
                      ? "bg-gray-900 text-white border-foreground"
                      : getLabelColor(label)
                  )}
                >
                  {label}
                  <span className="ml-1.5 text-xs opacity-70">({count})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-4">
            <div>
              <label className="text-sm font-medium text-foreground">Sort by</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="mt-1 block w-full rounded-md border px-3 py-2 text-sm focus:border focus:ring-0"
              >
                <option value="created">Date Created</option>
                <option value="updated">Last Updated</option>
                <option value="comments">Comments</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">Order</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
                className="mt-1 block w-full rounded-md border px-3 py-2 text-sm focus:border focus:ring-0"
              >
                <option value="desc">Newest First</option>
                <option value="asc">Oldest First</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && !showFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Active filters:</span>
          {selectedLanguage && (
            <Badge variant="secondary" className="gap-1">
              {selectedLanguage}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => setSelectedLanguage(null)} 
              />
            </Badge>
          )}
          {selectedLabel && (
            <Badge variant="secondary" className="gap-1">
              {selectedLabel}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => setSelectedLabel(null)} 
              />
            </Badge>
          )}
          {search && (
            <Badge variant="secondary" className="gap-1">
              &quot;{search}&quot;
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => setSearch("")} 
              />
            </Badge>
          )}
        </div>
      )}

      {/* Results Count */}
      {pagination && (
        <div className="text-sm text-muted-foreground">
          Showing {issues.length} of {pagination.totalCount} issues
        </div>
      )}

      {/* Issues List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="bg-card rounded-xl border p-4 animate-pulse"
            >
              <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
              <div className="flex items-center gap-4 mb-3">
                <div className="h-6 w-6 bg-gray-200 rounded-full" />
                <div className="h-4 bg-gray-200 rounded w-32" />
              </div>
              <div className="flex gap-2">
                <div className="h-6 bg-gray-200 rounded w-20" />
                <div className="h-6 bg-gray-200 rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      ) : issues.length === 0 ? (
        <div className="bg-card rounded-xl border p-12 text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">No issues found</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Try adjusting your filters or search term
          </p>
          {hasActiveFilters && (
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="bg-card rounded-xl border p-4 hover:border hover:shadow-sm transition-all group"
            >
              {/* Issue Title */}
              <div className="flex items-start justify-between gap-4">
                <a
                  href={issue.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground hover:text-blue-600 transition-colors line-clamp-2 flex-1"
                >
                  {issue.title}
                </a>
                <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>

              {/* Project Info */}
              <div className="flex items-center gap-3 mt-3">
                {issue.project.avatarUrl ? (
                  <Image
                    src={issue.project.avatarUrl}
                    alt={issue.project.fullName}
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full"
                  />
                ) : (
                  <div className="h-6 w-6 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white text-xs font-bold">
                    {issue.project.owner[0].toUpperCase()}
                  </div>
                )}
                <Link
                  href={`/explore/${issue.project.fullName}`}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {issue.project.fullName}
                </Link>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {issue.project.stars.toLocaleString()}
                </div>
                {issue.project.language && (
                  <Badge variant="outline" className="text-xs">
                    {issue.project.language}
                  </Badge>
                )}
              </div>

              {/* Labels and Meta */}
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {issue.labels.slice(0, 4).map((label) => (
                  <span
                    key={label}
                    className={cn(
                      "px-2 py-0.5 text-xs rounded-full border",
                      getLabelColor(label)
                    )}
                  >
                    {label}
                  </span>
                ))}
                {issue.labels.length > 4 && (
                  <span className="text-xs text-muted-foreground">
                    +{issue.labels.length - 4} more
                  </span>
                )}
                
                <span className="flex-1" />
                
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {issue.comments}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTimeAgo(issue.githubCreatedAt)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page - 1)}
            disabled={!pagination.hasPrevPage}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          
          <span className="text-sm text-muted-foreground">
            Page {page} of {pagination.totalPages}
          </span>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={!pagination.hasNextPage}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      )}
    </div>
  );
}

