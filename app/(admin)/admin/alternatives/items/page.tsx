/**
 * Admin Alternatives List Page
 * 
 * Lists all alternatives with filtering and CRUD actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getAlternatives() {
  return prisma.alternative.findMany({
    orderBy: [{ isFeatured: "desc" }, { stars: "desc" }],
    include: {
      toolCategory: {
        include: {
          domain: {
            include: {
              mainCategory: {
                select: { name: true, icon: true },
              },
            },
          },
        },
      },
      domain: {
        include: {
          mainCategory: {
            select: { name: true, icon: true },
          },
        },
      },
      _count: {
        select: { replaces: true },
      },
    },
  });
}

export default async function AdminAlternativesPage() {
  const alternatives = await getAlternatives();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/alternatives" className="hover:text-foreground">
          Alternatives
        </Link>
        <span>/</span>
        <span className="text-foreground">All Alternatives</span>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Alternatives</h1>
          <p className="text-muted-foreground">
            Open source alternatives to proprietary tools ({alternatives.length} total)
          </p>
        </div>
        <Link href="/admin/alternatives/items/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Alternative
          </Button>
        </Link>
      </div>

      {/* Alternatives Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {alternatives.map((alt) => {
          const categoryPath = alt.toolCategory 
            ? `${alt.toolCategory.domain.mainCategory.name} → ${alt.toolCategory.domain.name} → ${alt.toolCategory.name}`
            : `${alt.domain.mainCategory.name} → ${alt.domain.name}`;
          const categoryIcon = alt.toolCategory?.domain.mainCategory.icon || alt.domain.mainCategory.icon;
          
          return (
            <Link key={alt.id} href={`/admin/alternatives/items/${alt.id}`}>
              <Card className="h-full transition-all hover:shadow-md hover:border-emerald-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    {alt.logo ? (
                      <img
                        src={alt.logo}
                        alt={alt.name}
                        className="h-12 w-12 rounded-lg object-contain bg-muted p-1"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 font-bold text-lg">
                        {alt.name[0]}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base truncate">{alt.name}</CardTitle>
                        {alt.isFeatured && (
                          <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 text-xs">
                            Featured
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">/{alt.slug}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {alt.tagline && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {alt.tagline}
                    </p>
                  )}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{categoryIcon}</span>
                      <span className="truncate">{categoryPath}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-sm">
                        {alt.stars !== null && (
                          <span className="text-muted-foreground">⭐ {alt.stars.toLocaleString()}</span>
                        )}
                        {alt.license && (
                          <Badge variant="outline" className="text-xs">
                            {alt.license}
                          </Badge>
                        )}
                      </div>
                      {alt._count.replaces > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          Replaces {alt._count.replaces}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}

        {alternatives.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border p-8 text-center">
            <p className="text-muted-foreground">No alternatives yet</p>
            <Link href="/admin/alternatives/items/new">
              <Button variant="outline" className="mt-4">
                Add your first alternative
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
