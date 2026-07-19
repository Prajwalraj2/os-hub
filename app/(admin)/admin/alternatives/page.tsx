/**
 * Admin Alternatives Dashboard
 * 
 * Overview page showing stats and quick actions for managing alternatives.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

async function getStats() {
  const [
    categoriesCount,
    domainsCount,
    toolCategoriesCount,
    proprietaryToolsCount,
    alternativesCount,
    featuredCount,
    linkedToProjectsCount,
  ] = await Promise.all([
    prisma.alternativeMainCategory.count(),
    prisma.alternativeDomain.count(),
    prisma.alternativeToolCategory.count(),
    prisma.proprietaryTool.count(),
    prisma.alternative.count(),
    prisma.alternative.count({ where: { isFeatured: true } }),
    prisma.alternative.count({ where: { projectId: { not: null } } }),
  ]);

  return {
    categoriesCount,
    domainsCount,
    toolCategoriesCount,
    proprietaryToolsCount,
    alternativesCount,
    featuredCount,
    linkedToProjectsCount,
  };
}

async function getRecentAlternatives() {
  return prisma.alternative.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      toolCategory: {
        include: {
          domain: {
            include: {
              mainCategory: true,
            },
          },
        },
      },
    },
  });
}

export default async function AdminAlternativesPage() {
  const [stats, recentAlternatives] = await Promise.all([
    getStats(),
    getRecentAlternatives(),
  ]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Open Source Alternatives</h1>
          <p className="text-muted-foreground">
            Manage categories, domains, tools, and alternatives
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Link href="/admin/alternatives/categories">
          <Card className="transition-all hover:shadow-md hover:border-emerald-200">
            <CardHeader className="pb-2">
              <CardDescription>Main Categories</CardDescription>
              <CardTitle className="text-3xl text-emerald-600">{stats.categoriesCount}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Top-level categories like Tech, Design</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/alternatives/domains">
          <Card className="transition-all hover:shadow-md hover:border-emerald-200">
            <CardHeader className="pb-2">
              <CardDescription>Domains</CardDescription>
              <CardTitle className="text-3xl text-emerald-600">{stats.domainsCount}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Sub-categories like Web Dev, DevOps</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/alternatives/tool-categories">
          <Card className="transition-all hover:shadow-md hover:border-emerald-200">
            <CardHeader className="pb-2">
              <CardDescription>Tool Categories</CardDescription>
              <CardTitle className="text-3xl text-emerald-600">{stats.toolCategoriesCount}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Specific tool types like IDE, Terminal</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/alternatives/proprietary">
          <Card className="transition-all hover:shadow-md hover:border-emerald-200">
            <CardHeader className="pb-2">
              <CardDescription>Proprietary Tools</CardDescription>
              <CardTitle className="text-3xl text-emerald-600">{stats.proprietaryToolsCount}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Commercial tools being replaced</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Alternatives Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-200">
          <CardHeader className="pb-2">
            <CardDescription className="text-emerald-700 dark:text-emerald-400">Total Alternatives</CardDescription>
            <CardTitle className="text-4xl text-emerald-700 dark:text-emerald-400">{stats.alternativesCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin/alternatives/items">
              <Button variant="outline" size="sm" className="border-emerald-300 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10">
                View All
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Featured</CardDescription>
            <CardTitle className="text-3xl">{stats.featuredCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Highlighted on homepage</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Linked to Projects</CardDescription>
            <CardTitle className="text-3xl">{stats.linkedToProjectsCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Connected to OS Hub projects</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common management tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/alternatives/categories/new">
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Category
              </Button>
            </Link>
            <Link href="/admin/alternatives/domains/new">
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Domain
              </Button>
            </Link>
            <Link href="/admin/alternatives/tool-categories/new">
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Tool Category
              </Button>
            </Link>
            <Link href="/admin/alternatives/proprietary/new">
              <Button variant="outline">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Proprietary Tool
              </Button>
            </Link>
            <Link href="/admin/alternatives/items/new">
              <Button className="bg-emerald-600 hover:bg-emerald-700">
                <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Add Alternative
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Alternatives */}
      <Card>
        <CardHeader>
          <CardTitle>Recently Added</CardTitle>
          <CardDescription>Latest alternatives added to the database</CardDescription>
        </CardHeader>
        <CardContent>
          {recentAlternatives.length > 0 ? (
            <div className="space-y-3">
              {recentAlternatives.map((alt) => (
                <Link
                  key={alt.id}
                  href={`/admin/alternatives/items/${alt.id}`}
                  className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {alt.logo ? (
                      <img
                        src={alt.logo}
                        alt={alt.name}
                        className="h-10 w-10 rounded-lg object-contain bg-muted p-1"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-bold">
                        {alt.name[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-foreground">{alt.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {alt.toolCategory?.domain?.mainCategory?.name} → {alt.toolCategory?.domain?.name} → {alt.toolCategory?.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {alt.isFeatured && (
                      <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs text-amber-700 dark:text-amber-400">Featured</span>
                    )}
                    <svg className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border p-6 text-center">
              <p className="text-sm text-muted-foreground">No alternatives yet</p>
              <Link href="/admin/alternatives/items/new">
                <Button variant="outline" className="mt-4">
                  Add your first alternative
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
