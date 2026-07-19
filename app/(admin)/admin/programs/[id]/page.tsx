/**
 * Edit Program Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgramEditForm } from "@/components/admin/programs/program-edit-form";
import { ProgramActions } from "@/components/admin/programs/program-actions";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getProgram(id: string) {
  return prisma.program.findUnique({
    where: { id },
    include: {
      _count: {
        select: { programProjects: true },
      },
      programProjects: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          project: {
            select: {
              id: true,
              fullName: true,
              stars: true,
              language: true,
            },
          },
        },
      },
    },
  });
}

export default async function EditProgramPage({ params }: PageProps) {
  const { id } = await params;
  const program = await getProgram(id);

  if (!program) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/programs" className="hover:text-foreground">
          Programs
        </Link>
        <span>/</span>
        <span className="text-foreground">{program.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div
            className="h-16 w-16 rounded-xl flex items-center justify-center text-white text-xl font-bold"
            style={{ backgroundColor: program.primaryColor || "#6366f1" }}
          >
            {program.shortName?.[0] || program.name[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{program.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">{program.category}</Badge>
              {program.isFeatured && (
                <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200">
                  Featured
                </Badge>
              )}
              {!program.isActive && (
                <Badge variant="secondary">Inactive</Badge>
              )}
            </div>
          </div>
        </div>

        <ProgramActions
          programId={program.id}
          programName={program.name}
          websiteUrl={program.website}
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Linked Projects</p>
          <p className="text-2xl font-bold text-foreground">{program._count.programProjects}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Status</p>
          <p className="text-2xl font-bold text-foreground">{program.status}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground">Current Year</p>
          <p className="text-2xl font-bold text-foreground">{program.currentYear || "N/A"}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Program Details</CardTitle>
            <CardDescription>
              Edit program information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProgramEditForm program={program} />
          </CardContent>
        </Card>

        {/* Linked Projects */}
        <Card>
          <CardHeader>
            <CardTitle>Linked Projects</CardTitle>
            <CardDescription>
              Projects participating in this program
            </CardDescription>
          </CardHeader>
          <CardContent>
            {program.programProjects.length > 0 ? (
              <div className="space-y-2">
                {program.programProjects.map((link) => (
                  <Link
                    key={link.id}
                    href={`/admin/projects/${link.project.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                  >
                    <div>
                      <p className="font-medium text-foreground">{link.project.fullName}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>⭐ {link.project.stars.toLocaleString()}</span>
                        {link.project.language && (
                          <span>• {link.project.language}</span>
                        )}
                        {link.year && (
                          <span>• {link.year}</span>
                        )}
                      </div>
                    </div>
                    <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
                {program._count.programProjects > 10 && (
                  <p className="text-sm text-muted-foreground text-center pt-2">
                    And {program._count.programProjects - 10} more...
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border p-6 text-center">
                <p className="text-sm text-muted-foreground">No projects linked yet</p>
                <Link href="/admin/projects" className="text-sm text-violet-600 hover:underline">
                  Go to projects to link them
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


