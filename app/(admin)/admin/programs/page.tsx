/**
 * Admin Programs List Page
 * 
 * Lists all programs with actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getPrograms() {
  const programs = await prisma.program.findMany({
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    include: {
      _count: {
        select: { programProjects: true },
      },
    },
  });

  return programs.map((p) => ({
    ...p,
    projectCount: p._count.programProjects,
  }));
}

export default async function AdminProgramsPage() {
  const programs = await getPrograms();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Programs</h1>
          <p className="text-muted-foreground">
            Manage open source programs ({programs.length} total)
          </p>
        </div>
        <Link href="/admin/programs/new">
          <Button className="bg-violet-600 hover:bg-violet-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Program
          </Button>
        </Link>
      </div>

      {/* Programs Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {programs.map((program) => (
          <Link key={program.id} href={`/admin/programs/${program.id}`}>
            <Card className="h-full transition-all hover:shadow-md hover:border">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: program.primaryColor || "#6366f1" }}
                    >
                      {program.shortName?.[0] || program.name[0]}
                    </div>
                    <div>
                      <CardTitle className="text-base">{program.name}</CardTitle>
                      {program.shortName && (
                        <p className="text-xs text-muted-foreground">{program.shortName}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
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
              </CardHeader>
              <CardContent>
                {program.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {program.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {program.projectCount} projects
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {program.category}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {programs.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border p-8 text-center">
            <p className="text-muted-foreground">No programs yet</p>
            <Link href="/admin/programs/new">
              <Button variant="outline" className="mt-4">
                Add your first program
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}


