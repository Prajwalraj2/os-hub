/**
 * Edit Tool Category Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ToolCategoryForm } from "@/components/admin/alternatives/tool-category-form";
import { DeleteButton } from "@/components/admin/alternatives/delete-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getToolCategory(id: string) {
  return prisma.alternativeToolCategory.findUnique({
    where: { id },
    include: {
      domain: {
        include: {
          mainCategory: true,
        },
      },
      _count: {
        select: { alternatives: true },
      },
      alternatives: {
        take: 10,
        orderBy: { stars: "desc" },
        select: {
          id: true,
          name: true,
          slug: true,
          logo: true,
          stars: true,
          isFeatured: true,
        },
      },
    },
  });
}

async function getDomains() {
  return prisma.alternativeDomain.findMany({
    orderBy: [
      { mainCategory: { displayOrder: "asc" } },
      { displayOrder: "asc" },
    ],
    include: {
      mainCategory: {
        select: { id: true, name: true },
      },
    },
  });
}

export default async function EditToolCategoryPage({ params }: PageProps) {
  const { id } = await params;
  const [toolCategory, domains] = await Promise.all([
    getToolCategory(id),
    getDomains(),
  ]);

  if (!toolCategory) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/alternatives" className="hover:text-slate-700">
          Alternatives
        </Link>
        <span>/</span>
        <Link href="/admin/alternatives/tool-categories" className="hover:text-slate-700">
          Tool Categories
        </Link>
        <span>/</span>
        <span className="text-slate-900">{toolCategory.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-3xl">
            {toolCategory.icon || "🔧"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{toolCategory.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">/{toolCategory.slug}</Badge>
              <Badge variant="secondary">
                {toolCategory.domain.icon} {toolCategory.domain.name}
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {toolCategory.domain.mainCategory.icon} {toolCategory.domain.mainCategory.name}
              </Badge>
            </div>
          </div>
        </div>

        <DeleteButton
          id={toolCategory.id}
          name={toolCategory.name}
          endpoint="/api/admin/alternatives/tool-categories"
          redirectTo="/admin/alternatives/tool-categories"
          itemType="tool category"
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Alternatives</p>
          <p className="text-2xl font-bold text-slate-900">{toolCategory._count.alternatives}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Display Order</p>
          <p className="text-2xl font-bold text-slate-900">{toolCategory.displayOrder}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Tool Category Details</CardTitle>
            <CardDescription>Edit tool category information</CardDescription>
          </CardHeader>
          <CardContent>
            <ToolCategoryForm toolCategory={toolCategory} domains={domains} mode="edit" />
          </CardContent>
        </Card>

        {/* Alternatives */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Alternatives</CardTitle>
              <CardDescription>Open source tools in this category</CardDescription>
            </div>
            <Link href={`/admin/alternatives/items/new?toolCategoryId=${toolCategory.id}`}>
              <Badge className="bg-emerald-600 hover:bg-emerald-700 cursor-pointer">
                + Add Alternative
              </Badge>
            </Link>
          </CardHeader>
          <CardContent>
            {toolCategory.alternatives.length > 0 ? (
              <div className="space-y-2">
                {toolCategory.alternatives.map((alt) => (
                  <Link
                    key={alt.id}
                    href={`/admin/alternatives/items/${alt.id}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {alt.logo ? (
                        <img
                          src={alt.logo}
                          alt={alt.name}
                          className="h-8 w-8 rounded object-contain bg-slate-100 p-0.5"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm">
                          {alt.name[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{alt.name}</p>
                        <p className="text-xs text-slate-500">
                          ⭐ {alt.stars?.toLocaleString() || 0}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {alt.isFeatured && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">Featured</span>
                      )}
                      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                ))}
                {toolCategory._count.alternatives > 10 && (
                  <p className="text-sm text-slate-500 text-center pt-2">
                    And {toolCategory._count.alternatives - 10} more...
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                <p className="text-sm text-slate-500">No alternatives yet</p>
                <Link
                  href={`/admin/alternatives/items/new?toolCategoryId=${toolCategory.id}`}
                  className="text-sm text-emerald-600 hover:underline"
                >
                  Add your first alternative
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
