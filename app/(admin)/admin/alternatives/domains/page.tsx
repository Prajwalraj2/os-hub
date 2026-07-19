/**
 * Admin Domains List Page
 * 
 * Lists all domains with CRUD actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getDomains() {
  return prisma.alternativeDomain.findMany({
    orderBy: [
      { mainCategory: { displayOrder: "asc" } },
      { displayOrder: "asc" },
    ],
    include: {
      mainCategory: {
        select: { id: true, name: true, icon: true },
      },
      _count: {
        select: { 
          toolCategories: true,
          alternatives: true,
        },
      },
    },
  });
}

export default async function AdminDomainsPage() {
  const domains = await getDomains();

  // Group domains by main category
  const groupedDomains = domains.reduce((acc, domain) => {
    const catId = domain.mainCategory.id;
    if (!acc[catId]) {
      acc[catId] = {
        category: domain.mainCategory,
        domains: [],
      };
    }
    acc[catId].domains.push(domain);
    return acc;
  }, {} as Record<string, { category: { id: string; name: string; icon: string | null }; domains: typeof domains }>);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/alternatives" className="hover:text-foreground">
          Alternatives
        </Link>
        <span>/</span>
        <span className="text-foreground">Domains</span>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Domains</h1>
          <p className="text-muted-foreground">
            Sub-categories under main categories ({domains.length} total)
          </p>
        </div>
        <Link href="/admin/alternatives/domains/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Domain
          </Button>
        </Link>
      </div>

      {/* Domains by Category */}
      {Object.values(groupedDomains).map(({ category, domains: categoryDomains }) => (
        <div key={category.id} className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">{category.icon || "📁"}</span>
            <h2 className="text-lg font-semibold text-foreground">{category.name}</h2>
            <Badge variant="secondary">{categoryDomains.length}</Badge>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {categoryDomains.map((domain) => (
              <Link key={domain.id} href={`/admin/alternatives/domains/${domain.id}`}>
                <Card className="h-full transition-all hover:shadow-md hover:border-emerald-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/10 flex items-center justify-center text-xl">
                          {domain.icon || "📂"}
                        </div>
                        <div>
                          <CardTitle className="text-base">{domain.name}</CardTitle>
                          <p className="text-xs text-muted-foreground">/{domain.slug}</p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {domain.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {domain.description}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span>{domain._count.toolCategories} tool categories</span>
                      <span>•</span>
                      <span>{domain._count.alternatives} alternatives</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ))}

      {domains.length === 0 && (
        <div className="rounded-lg border border-dashed border p-8 text-center">
          <p className="text-muted-foreground">No domains yet</p>
          <Link href="/admin/alternatives/domains/new">
            <Button variant="outline" className="mt-4">
              Add your first domain
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}
