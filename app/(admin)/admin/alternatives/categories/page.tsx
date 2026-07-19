/**
 * Admin Main Categories List Page
 * 
 * Lists all main categories with CRUD actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getCategories() {
  return prisma.alternativeMainCategory.findMany({
    orderBy: { displayOrder: "asc" },
    include: {
      _count: {
        select: { domains: true },
      },
      domains: {
        take: 5,
        select: { name: true },
      },
    },
  });
}

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/alternatives" className="hover:text-foreground">
          Alternatives
        </Link>
        <span>/</span>
        <span className="text-foreground">Categories</span>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Main Categories</h1>
          <p className="text-muted-foreground">
            Top-level categories for organizing alternatives ({categories.length} total)
          </p>
        </div>
        <Link href="/admin/alternatives/categories/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Category
          </Button>
        </Link>
      </div>

      {/* Categories Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link key={category.id} href={`/admin/alternatives/categories/${category.id}`}>
            <Card className="h-full transition-all hover:shadow-md hover:border-emerald-200">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-emerald-500/10 to-teal-500/10 flex items-center justify-center text-2xl">
                      {category.icon || "📁"}
                    </div>
                    <div>
                      <CardTitle className="text-base">{category.name}</CardTitle>
                      <p className="text-xs text-muted-foreground">/{category.slug}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Order: {category.displayOrder}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {category.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {category.description}
                  </p>
                )}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {category._count.domains} domains
                    </span>
                  </div>
                  {category.domains.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {category.domains.map((domain) => (
                        <span
                          key={domain.name}
                          className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          {domain.name}
                        </span>
                      ))}
                      {category._count.domains > 5 && (
                        <span className="text-xs text-muted-foreground">
                          +{category._count.domains - 5} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {categories.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border p-8 text-center">
            <p className="text-muted-foreground">No categories yet</p>
            <Link href="/admin/alternatives/categories/new">
              <Button variant="outline" className="mt-4">
                Add your first category
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
