/**
 * Admin Tool Categories List Page
 * 
 * Lists all tool categories with CRUD actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getToolCategories() {
  return prisma.alternativeToolCategory.findMany({
    orderBy: [
      { domain: { mainCategory: { displayOrder: "asc" } } },
      { domain: { displayOrder: "asc" } },
      { displayOrder: "asc" },
    ],
    include: {
      domain: {
        include: {
          mainCategory: {
            select: { id: true, name: true, icon: true },
          },
        },
      },
      _count: {
        select: { alternatives: true },
      },
    },
  });
}

export default async function AdminToolCategoriesPage() {
  const toolCategories = await getToolCategories();

  // Group by domain
  const groupedByDomain = toolCategories.reduce((acc, tc) => {
    const domainId = tc.domain.id;
    if (!acc[domainId]) {
      acc[domainId] = {
        domain: tc.domain,
        toolCategories: [],
      };
    }
    acc[domainId].toolCategories.push(tc);
    return acc;
  }, {} as Record<string, { domain: typeof toolCategories[0]["domain"]; toolCategories: typeof toolCategories }>);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/alternatives" className="hover:text-foreground">
          Alternatives
        </Link>
        <span>/</span>
        <span className="text-foreground">Tool Categories</span>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tool Categories</h1>
          <p className="text-muted-foreground">
            Specific tool types within domains ({toolCategories.length} total)
          </p>
        </div>
        <Link href="/admin/alternatives/tool-categories/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Tool Category
          </Button>
        </Link>
      </div>

      {/* Tool Categories by Domain */}
      {Object.values(groupedByDomain).map(({ domain, toolCategories: domainTCs }) => (
        <div key={domain.id} className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">{domain.icon || "📂"}</span>
            <h2 className="text-lg font-semibold text-foreground">{domain.name}</h2>
            <Badge variant="secondary" className="text-xs">
              {domain.mainCategory.icon} {domain.mainCategory.name}
            </Badge>
            <Badge variant="outline">{domainTCs.length}</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {domainTCs.map((tc) => (
              <Link key={tc.id} href={`/admin/alternatives/tool-categories/${tc.id}`}>
                <Card className="h-full transition-all hover:shadow-md hover:border-emerald-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/10 flex items-center justify-center text-xl">
                        {tc.icon || "🔧"}
                      </div>
                      <div>
                        <CardTitle className="text-base">{tc.name}</CardTitle>
                        <p className="text-xs text-muted-foreground">/{tc.slug}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {tc.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                        {tc.description}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {tc._count.alternatives} alternatives
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {toolCategories.length === 0 && (
        <div className="rounded-lg border border-dashed border p-8 text-center">
          <p className="text-muted-foreground">No tool categories yet</p>
          <Link href="/admin/alternatives/tool-categories/new">
            <Button variant="outline" className="mt-4">
              Add your first tool category
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
