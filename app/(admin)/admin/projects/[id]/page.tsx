/**
 * Edit Project Page
 * 
 * View and edit project details, manage program links.
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProjectEditForm } from "@/components/admin/projects/project-edit-form";
import { ProjectProgramsManager } from "@/components/admin/projects/project-programs-manager";
import { ProjectActions } from "@/components/admin/projects/project-actions";
import { CategoryPicker } from "@/components/admin/projects/category-picker";
import { buildCategoryOptions } from "@/lib/services/category";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getProject(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      programProjects: {
        include: {
          program: {
            select: {
              id: true,
              slug: true,
              name: true,
              shortName: true,
              primaryColor: true,
            },
          },
        },
        orderBy: { year: "desc" },
      },
      _count: {
        select: { bookmarks: true },
      },
    },
  });

  if (!project) return null;

  // Get all programs for linking
  const programs = await prisma.program.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
      shortName: true,
    },
    orderBy: { name: "asc" },
  });

  // Whole category tree (flat) for the Field picker
  const categories = await prisma.category.findMany({
    select: { id: true, name: true, parentId: true },
    orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
  });

  return { project, programs, categoryOptions: buildCategoryOptions(categories) };
}

export default async function EditProjectPage({ params }: PageProps) {
  const { id } = await params;
  const data = await getProject(id);

  if (!data) {
    notFound();
  }

  const { project, programs, categoryOptions } = data;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/projects" className="hover:text-foreground">
          Projects
        </Link>
        <span>/</span>
        <span className="text-foreground">{project.fullName}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {project.avatarUrl ? (
            <img
              src={project.avatarUrl}
              alt={project.owner}
              className="h-16 w-16 rounded-xl"
            />
          ) : (
            <div className="h-16 w-16 rounded-xl bg-muted" />
          )}
          <div>
            <h1 className="text-2xl font-bold text-foreground">{project.fullName}</h1>
            <div className="flex items-center gap-2 mt-1">
              {project.language && (
                <Badge variant="secondary">{project.language}</Badge>
              )}
              {project.isArchived && (
                <Badge variant="secondary" className="bg-muted">Archived</Badge>
              )}
              {project.healthGrade && (
                <Badge
                  variant="outline"
                  className={getHealthColor(project.healthGrade)}
                >
                  Health: {project.healthGrade}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <ProjectActions
          projectId={project.id}
          projectName={project.fullName}
          githubUrl={`https://github.com/${project.fullName}`}
        />
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-5">
        <StatCard label="Stars" value={project.stars} icon="⭐" />
        <StatCard label="Forks" value={project.forks} icon="🍴" />
        <StatCard label="Open Issues" value={project.openIssues} icon="🔓" />
        <StatCard label="Good First Issues" value={project.goodFirstIssueCount} icon="✨" />
        <StatCard label="Bookmarks" value={project._count.bookmarks} icon="🔖" />
      </div>

      {/* Field / Category */}
      <Card>
        <CardHeader>
          <CardTitle>Field / Category</CardTitle>
          <CardDescription>
            Which field this project belongs to. Drives field-based discovery on
            the Projects explorer. Changes save automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryPicker
            projectId={project.id}
            currentCategoryId={project.categoryId}
            categories={categoryOptions}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>
              Edit project information. Changes are saved automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectEditForm project={project} />
          </CardContent>
        </Card>

        {/* Programs Manager */}
        <Card>
          <CardHeader>
            <CardTitle>Linked Programs</CardTitle>
            <CardDescription>
              Programs this project participates in (GSoC, Hacktoberfest, etc.)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectProgramsManager
              projectId={project.id}
              linkedPrograms={project.programProjects}
              availablePrograms={programs}
            />
          </CardContent>
        </Card>
      </div>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
          <CardDescription>
            Read-only information from GitHub
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetaItem label="GitHub ID" value={project.githubId.toString()} />
            <MetaItem label="Sync Tier" value={project.syncTier} />
            <MetaItem
              label="Last Synced"
              value={project.lastSyncedAt ? new Date(project.lastSyncedAt).toLocaleString() : "Never"}
            />
            <MetaItem
              label="Created in DB"
              value={new Date(project.createdAt).toLocaleDateString()}
            />
            <MetaItem
              label="Created on GitHub"
              value={project.githubCreatedAt ? new Date(project.githubCreatedAt).toLocaleDateString() : "Unknown"}
            />
            <MetaItem
              label="Last Push"
              value={project.githubPushedAt ? new Date(project.githubPushedAt).toLocaleDateString() : "Unknown"}
            />
            <MetaItem label="Is Fork" value={project.isFork ? "Yes" : "No"} />
            <MetaItem label="Watchers" value={project.watchers.toString()} />
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center gap-2">
        <span className="text-lg">{icon}</span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold text-foreground mt-1">{value.toLocaleString()}</p>
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm text-foreground">{value}</dd>
    </div>
  );
}

function getHealthColor(grade: string): string {
  const colors: Record<string, string> = {
    "A+": "border-emerald-300 text-emerald-700 dark:text-emerald-400",
    "A": "border-green-300 text-green-700 dark:text-green-400",
    "B": "border-lime-300 text-lime-700",
    "C": "border-yellow-300 text-yellow-700",
    "D": "border-orange-300 text-orange-700 dark:text-orange-400",
    "F": "border-red-300 text-red-700 dark:text-red-400",
  };
  return colors[grade] || "border text-foreground";
}


