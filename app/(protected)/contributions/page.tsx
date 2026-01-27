"use client";

/**
 * Contribution Tracker
 * 
 * ═══════════════════════════════════════════════════════════════════
 * Visual timeline of user's GitHub contributions with filtering and
 * statistics.
 * ═══════════════════════════════════════════════════════════════════
 */

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { 
  GitPullRequest, 
  GitMerge, 
  MessageSquare,
  ExternalLink,
  RefreshCw,
  Filter,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  CircleDot,
  ChevronLeft,
  ChevronRight,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Contribution {
  id: string;
  type: string;
  title: string;
  url: string;
  number: number;
  repoFullName: string;
  repoOwner: string;
  repoName: string;
  repoAvatarUrl: string | null;
  state: string;
  isExternal: boolean;
  githubCreatedAt: string;
}

interface Stats {
  total: number;
  byType: Record<string, number>;
}

interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Type icons and colors
const typeConfig: Record<string, { icon: typeof GitPullRequest; color: string; label: string }> = {
  pr_created: {
    icon: GitPullRequest,
    color: "text-blue-500 bg-blue-50 border-blue-200",
    label: "PR Created",
  },
  pr_merged: {
    icon: GitMerge,
    color: "text-purple-500 bg-purple-50 border-purple-200",
    label: "PR Merged",
  },
  issue_opened: {
    icon: CircleDot,
    color: "text-green-500 bg-green-50 border-green-200",
    label: "Issue Opened",
  },
  review: {
    icon: MessageSquare,
    color: "text-amber-500 bg-amber-50 border-amber-200",
    label: "Code Review",
  },
};

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return formatDate(dateString);
}

// Group contributions by date
function groupByDate(contributions: Contribution[]): Record<string, Contribution[]> {
  return contributions.reduce((acc, contrib) => {
    const date = new Date(contrib.githubCreatedAt).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(contrib);
    return acc;
  }, {} as Record<string, Contribution[]>);
}

export default function ContributionsPage() {
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  
  // Filters
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [externalOnly, setExternalOnly] = useState(false);
  const [page, setPage] = useState(1);

  // Fetch contributions
  const fetchContributions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "20",
      });
      
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (externalOnly) params.set("external", "true");
      
      const response = await fetch(`/api/user/contributions?${params}`);
      if (response.ok) {
        const data = await response.json();
        setContributions(data.data || []);
        setStats(data.stats || null);
        setPagination(data.pagination || null);
      }
    } catch (error) {
      console.error("Failed to fetch contributions:", error);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, externalOnly, page]);

  useEffect(() => {
    fetchContributions();
  }, [fetchContributions]);

  // Sync contributions from GitHub
  const syncContributions = async () => {
    setSyncing(true);
    try {
      const response = await fetch("/api/user/contributions", {
        method: "POST",
      });
      
      if (response.ok) {
        await fetchContributions();
      }
    } catch (error) {
      console.error("Failed to sync contributions:", error);
    } finally {
      setSyncing(false);
    }
  };

  const groupedContributions = groupByDate(contributions);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Contributions
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track your open source journey
          </p>
        </div>
        
        <Button
          onClick={syncContributions}
          disabled={syncing}
          className="gap-2"
        >
          {syncing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          {syncing ? "Syncing..." : "Sync from GitHub"}
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <TrendingUp className="h-4 w-4" />
              Total
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.total}
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <GitPullRequest className="h-4 w-4 text-blue-500" />
              PRs Created
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.byType.pr_created || 0}
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <GitMerge className="h-4 w-4 text-purple-500" />
              PRs Merged
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.byType.pr_merged || 0}
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
              External
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {contributions.filter(c => c.isExternal).length}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Filter:</span>
          </div>
          
          {/* Type Filter */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={typeFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => { setTypeFilter("all"); setPage(1); }}
            >
              All
            </Button>
            {Object.entries(typeConfig).map(([type, config]) => (
              <Button
                key={type}
                variant={typeFilter === type ? "default" : "outline"}
                size="sm"
                onClick={() => { setTypeFilter(type); setPage(1); }}
                className="gap-1"
              >
                <config.icon className="h-3.5 w-3.5" />
                {config.label}
              </Button>
            ))}
          </div>
          
          <div className="h-6 w-px bg-gray-200" />
          
          {/* External Only Toggle */}
          <Button
            variant={externalOnly ? "default" : "outline"}
            size="sm"
            onClick={() => { setExternalOnly(!externalOnly); setPage(1); }}
          >
            External Only
          </Button>
        </div>
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
              <div className="flex items-start gap-4">
                <div className="h-10 w-10 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : contributions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <GitPullRequest className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-1">No contributions yet</h3>
          <p className="text-sm text-gray-500 mb-4">
            Sync your GitHub activity to see your contributions here
          </p>
          <Button onClick={syncContributions} disabled={syncing}>
            {syncing ? "Syncing..." : "Sync from GitHub"}
          </Button>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gray-200 hidden md:block" />
          
          {Object.entries(groupedContributions).map(([date, items]) => (
            <div key={date} className="mb-8">
              {/* Date Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="hidden md:flex h-12 w-12 items-center justify-center rounded-full bg-white border-2 border-gray-200 z-10">
                  <Calendar className="h-5 w-5 text-gray-500" />
                </div>
                <div className="bg-gray-100 px-3 py-1.5 rounded-full">
                  <span className="text-sm font-medium text-gray-700">
                    {formatRelativeDate(items[0].githubCreatedAt)}
                  </span>
                </div>
              </div>
              
              {/* Contributions for this date */}
              <div className="space-y-3 md:ml-16">
                {items.map((contrib) => {
                  const config = typeConfig[contrib.type] || typeConfig.pr_created;
                  const Icon = config.icon;
                  
                  return (
                    <div
                      key={contrib.id}
                      className="bg-white rounded-xl border border-gray-200 p-4 hover:border-gray-300 hover:shadow-sm transition-all group"
                    >
                      <div className="flex items-start gap-4">
                        {/* Type Icon */}
                        <div className={cn(
                          "h-10 w-10 rounded-full border flex items-center justify-center flex-shrink-0",
                          config.color
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={contrib.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium text-gray-900 hover:text-blue-600 transition-colors line-clamp-2"
                            >
                              {contrib.title}
                            </a>
                            <ExternalLink className="h-4 w-4 text-gray-400 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                          
                          {/* Repo Info */}
                          <div className="flex items-center gap-2 mt-2">
                            {contrib.repoAvatarUrl ? (
                              <Image
                                src={contrib.repoAvatarUrl}
                                alt={contrib.repoFullName}
                                width={20}
                                height={20}
                                className="h-5 w-5 rounded-full"
                              />
                            ) : (
                              <div className="h-5 w-5 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white text-xs font-bold">
                                {contrib.repoOwner[0].toUpperCase()}
                              </div>
                            )}
                            <span className="text-sm text-gray-600">
                              {contrib.repoFullName}
                            </span>
                            <span className="text-sm text-gray-400">
                              #{contrib.number}
                            </span>
                            
                            {contrib.isExternal && (
                              <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                                External
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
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
          
          <span className="text-sm text-gray-500">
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

