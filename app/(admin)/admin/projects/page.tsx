/**
 * Admin Projects List Page
 * 
 * Lists all projects with filtering, sorting, and actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProjectsTable } from "@/components/admin/projects/projects-table";
import { buildCategoryOptions } from "@/lib/services/category";

interface PageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
    language?: string;
    healthGrade?: string;
    hasGoodFirstIssues?: string;
    isArchived?: string;
    sort?: string;
    order?: string;
  }>;
}

async function getProjects(params: Awaited<PageProps["searchParams"]>) {
  const page = parseInt(params.page || "1");
  const limit = 20;
  const skip = (page - 1) * limit;

  // Build where clause
  const where: Record<string, unknown> = {};

  if (params.search) {
    where.OR = [
      { name: { contains: params.search, mode: "insensitive" } },
      { owner: { contains: params.search, mode: "insensitive" } },
      { fullName: { contains: params.search, mode: "insensitive" } },
    ];
  }

  if (params.language) {
    where.language = params.language;
  }

  if (params.healthGrade) {
    where.healthGrade = params.healthGrade;
  }

  if (params.hasGoodFirstIssues === "true") {
    where.hasGoodFirstIssues = true;
  }

  if (params.isArchived === "true") {
    where.isArchived = true;
  } else if (params.isArchived === "false") {
    where.isArchived = false;
  }

  // Build order by
  const orderBy: Record<string, string> = {};
  const sortField = params.sort || "createdAt";
  const sortOrder = params.order || "desc";
  orderBy[sortField] = sortOrder;

  const [projects, totalCount, languages, categories] = await Promise.all([
    prisma.project.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      select: {
        id: true,
        fullName: true,
        owner: true,
        name: true,
        description: true,
        avatarUrl: true,
        stars: true,
        forks: true,
        openIssues: true,
        language: true,
        isArchived: true,
        hasGoodFirstIssues: true,
        goodFirstIssueCount: true,
        healthScore: true,
        healthGrade: true,
        syncTier: true,
        lastSyncedAt: true,
        createdAt: true,
        categoryId: true,
        category: { select: { id: true, name: true } },
        _count: {
          select: { bookmarks: true, programProjects: true },
        },
      },
    }),
    prisma.project.count({ where }),
    // Get unique languages for filter
    prisma.project.groupBy({
      by: ["language"],
      _count: { language: true },
      orderBy: { _count: { language: "desc" } },
      where: { language: { not: null } },
    }),
    // Whole category tree (flat) for the inline Field picker
    prisma.category.findMany({
      select: { id: true, name: true, parentId: true },
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return {
    projects: projects.map((p) => ({
      ...p,
      bookmarksCount: p._count.bookmarks,
      programsCount: p._count.programProjects,
    })),
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    languages: languages.map((l) => l.language).filter(Boolean) as string[],
    categoryOptions: buildCategoryOptions(categories),
  };
}

export default async function AdminProjectsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const data = await getProjects(params);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground">
            Manage open source projects ({data.totalCount} total)
          </p>
        </div>
        <Link href="/admin/projects/new">
          <Button className="bg-violet-600 hover:bg-violet-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Project
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <MiniStatCard
          label="Total Projects"
          value={data.totalCount}
        />
        <MiniStatCard
          label="With Good First Issues"
          value={data.projects.filter((p) => p.hasGoodFirstIssues).length}
        />
        <MiniStatCard
          label="Never Synced"
          value={data.projects.filter((p) => !p.lastSyncedAt).length}
        />
        <MiniStatCard
          label="Archived"
          value={data.projects.filter((p) => p.isArchived).length}
        />
      </div>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Projects</CardTitle>
          <CardDescription>
            Click on a project to edit or manage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProjectsTable
            projects={data.projects}
            totalCount={data.totalCount}
            totalPages={data.totalPages}
            currentPage={data.currentPage}
            languages={data.languages}
            categoryOptions={data.categoryOptions}
            searchParams={params}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function MiniStatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}


