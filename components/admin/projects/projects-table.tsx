"use client";

/**
 * Projects Data Table
 * 
 * Interactive table with search, filters, pagination, and actions.
 */

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface Project {
  id: string;
  fullName: string;
  owner: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  language: string | null;
  isArchived: boolean;
  hasGoodFirstIssues: boolean;
  goodFirstIssueCount: number;
  healthScore: number | null;
  healthGrade: string | null;
  syncTier: string;
  lastSyncedAt: Date | null;
  createdAt: Date;
  bookmarksCount: number;
  programsCount: number;
}

interface ProjectsTableProps {
  projects: Project[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  languages: string[];
  searchParams: Record<string, string | undefined>;
}

export function ProjectsTable({
  projects,
  totalCount,
  totalPages,
  currentPage,
  languages,
  searchParams,
}: ProjectsTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(searchParams.search || "");
  const [syncing, setSyncing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Update URL with new params
  const updateParams = (newParams: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { ...searchParams, ...newParams };
    
    Object.entries(merged).forEach(([key, value]) => {
      if (value && value !== "") {
        params.set(key, value);
      }
    });

    router.push(`/admin/projects?${params.toString()}`);
  };

  // Handle search submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search, page: "1" });
  };

  // Handle sync
  const handleSync = async (projectId: string) => {
    setSyncing(projectId);
    try {
      const res = await fetch(`/api/admin/projects/${projectId}/sync`, {
        method: "POST",
      });
      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setSyncing(null);
    }
  };

  // Handle delete
  const handleDelete = async (projectId: string, projectName: string) => {
    if (!confirm(`Are you sure you want to delete "${projectName}"? This action cannot be undone.`)) {
      return;
    }

    setDeleting(projectId);
    try {
      const res = await fetch(`/api/admin/projects/${projectId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Button type="submit" variant="outline" size="sm">
            Search
          </Button>
        </form>

        {/* Language Filter */}
        <Select
          value={searchParams.language || "all"}
          onValueChange={(value) =>
            updateParams({ language: value === "all" ? undefined : value, page: "1" })
          }
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Languages</SelectItem>
            {languages.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {lang}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Health Grade Filter */}
        <Select
          value={searchParams.healthGrade || "all"}
          onValueChange={(value) =>
            updateParams({ healthGrade: value === "all" ? undefined : value, page: "1" })
          }
        >
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Health" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Grades</SelectItem>
            <SelectItem value="A+">A+</SelectItem>
            <SelectItem value="A">A</SelectItem>
            <SelectItem value="B">B</SelectItem>
            <SelectItem value="C">C</SelectItem>
            <SelectItem value="D">D</SelectItem>
            <SelectItem value="F">F</SelectItem>
          </SelectContent>
        </Select>

        {/* Good First Issues Filter */}
        <Select
          value={searchParams.hasGoodFirstIssues || "all"}
          onValueChange={(value) =>
            updateParams({ hasGoodFirstIssues: value === "all" ? undefined : value, page: "1" })
          }
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Good First Issues" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            <SelectItem value="true">With Issues</SelectItem>
            <SelectItem value="false">Without Issues</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {(searchParams.search || searchParams.language || searchParams.healthGrade || searchParams.hasGoodFirstIssues) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/admin/projects")}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="rounded-lg border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                Project
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                Stats
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                Health
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500">
                Last Synced
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {projects.map((project) => (
              <tr key={project.id} className="hover:bg-slate-50 transition-colors">
                {/* Project Info */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {project.avatarUrl ? (
                      <img
                        src={project.avatarUrl}
                        alt={project.owner}
                        className="h-8 w-8 rounded-lg"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-lg bg-slate-200" />
                    )}
                    <div>
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="font-medium text-slate-900 hover:text-violet-600"
                      >
                        {project.fullName}
                      </Link>
                      <div className="flex items-center gap-2 mt-0.5">
                        {project.language && (
                          <span className="text-xs text-slate-500">{project.language}</span>
                        )}
                        {project.programsCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {project.programsCount} programs
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Stats */}
                <td className="px-4 py-3">
                  <div className="flex items-center gap-4 text-sm text-slate-600">
                    <span title="Stars">⭐ {project.stars.toLocaleString()}</span>
                    <span title="Forks">🍴 {project.forks.toLocaleString()}</span>
                    {project.hasGoodFirstIssues && (
                      <span title="Good First Issues" className="text-green-600">
                        ✓ {project.goodFirstIssueCount}
                      </span>
                    )}
                  </div>
                </td>

                {/* Health */}
                <td className="px-4 py-3">
                  {project.healthGrade ? (
                    <HealthBadge grade={project.healthGrade} score={project.healthScore} />
                  ) : (
                    <span className="text-xs text-slate-400">Not rated</span>
                  )}
                </td>

                {/* Status */}
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {project.isArchived && (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                        Archived
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs",
                        project.syncTier === "hot" && "border-red-200 text-red-600",
                        project.syncTier === "warm" && "border-orange-200 text-orange-600",
                        project.syncTier === "cold" && "border-blue-200 text-blue-600"
                      )}
                    >
                      {project.syncTier}
                    </Badge>
                  </div>
                </td>

                {/* Last Synced */}
                <td className="px-4 py-3">
                  <span className="text-sm text-slate-500">
                    {project.lastSyncedAt
                      ? formatRelativeTime(new Date(project.lastSyncedAt))
                      : "Never"}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-4 py-3 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                        </svg>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/admin/projects/${project.id}`}>
                          Edit Project
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <a
                          href={`https://github.com/${project.fullName}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View on GitHub
                        </a>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleSync(project.id)}
                        disabled={syncing === project.id}
                      >
                        {syncing === project.id ? "Syncing..." : "Sync Now"}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDelete(project.id, project.fullName)}
                        disabled={deleting === project.id}
                        className="text-red-600 focus:text-red-600"
                      >
                        {deleting === project.id ? "Deleting..." : "Delete Project"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}

            {projects.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  No projects found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {(currentPage - 1) * 20 + 1} to {Math.min(currentPage * 20, totalCount)} of {totalCount} projects
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => updateParams({ page: String(currentPage - 1) })}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => updateParams({ page: String(currentPage + 1) })}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// Health Grade Badge
function HealthBadge({ grade, score }: { grade: string; score: number | null }) {
  const colors: Record<string, string> = {
    "A+": "bg-emerald-100 text-emerald-700 border-emerald-200",
    "A": "bg-green-100 text-green-700 border-green-200",
    "B": "bg-lime-100 text-lime-700 border-lime-200",
    "C": "bg-yellow-100 text-yellow-700 border-yellow-200",
    "D": "bg-orange-100 text-orange-700 border-orange-200",
    "F": "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium",
        colors[grade] || "bg-slate-100 text-slate-600"
      )}
      title={score ? `Health Score: ${score}` : undefined}
    >
      {grade}
      {score && <span className="text-[10px] opacity-70">({score})</span>}
    </span>
  );
}

// Relative time formatter
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}


