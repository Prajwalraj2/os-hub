/**
 * Edit Category Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CategoryForm } from "@/components/admin/alternatives/category-form";
import { DeleteButton } from "@/components/admin/alternatives/delete-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getCategory(id: string) {
  return prisma.alternativeMainCategory.findUnique({
    where: { id },
    include: {
      _count: {
        select: { domains: true },
      },
      domains: {
        orderBy: { displayOrder: "asc" },
        include: {
          _count: {
            select: { 
              toolCategories: true,
              alternatives: true,
            },
          },
        },
      },
    },
  });
}

export default async function EditCategoryPage({ params }: PageProps) {
  const { id } = await params;
  const category = await getCategory(id);

  if (!category) {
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
        <Link href="/admin/alternatives/categories" className="hover:text-slate-700">
          Categories
        </Link>
        <span>/</span>
        <span className="text-slate-900">{category.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-3xl">
            {category.icon || "📁"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{category.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">/{category.slug}</Badge>
              <Badge variant="secondary">Order: {category.displayOrder}</Badge>
            </div>
          </div>
        </div>

        <DeleteButton
          id={category.id}
          name={category.name}
          endpoint="/api/admin/alternatives/main-categories"
          redirectTo="/admin/alternatives/categories"
          itemType="category"
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Domains</p>
          <p className="text-2xl font-bold text-slate-900">{category._count.domains}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Tool Categories</p>
          <p className="text-2xl font-bold text-slate-900">
            {category.domains.reduce((sum, d) => sum + d._count.toolCategories, 0)}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Alternatives</p>
          <p className="text-2xl font-bold text-slate-900">
            {category.domains.reduce((sum, d) => sum + d._count.alternatives, 0)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Category Details</CardTitle>
            <CardDescription>Edit category information</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryForm category={category} mode="edit" />
          </CardContent>
        </Card>

        {/* Domains */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Domains</CardTitle>
              <CardDescription>Sub-categories under this main category</CardDescription>
            </div>
            <Link href={`/admin/alternatives/domains/new?categoryId=${category.id}`}>
              <Badge className="bg-emerald-600 hover:bg-emerald-700 cursor-pointer">
                + Add Domain
              </Badge>
            </Link>
          </CardHeader>
          <CardContent>
            {category.domains.length > 0 ? (
              <div className="space-y-2">
                {category.domains.map((domain) => (
                  <Link
                    key={domain.id}
                    href={`/admin/alternatives/domains/${domain.id}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{domain.icon || "📂"}</span>
                      <div>
                        <p className="font-medium text-slate-900">{domain.name}</p>
                        <p className="text-xs text-slate-500">
                          {domain._count.toolCategories} tool categories • {domain._count.alternatives} alternatives
                        </p>
                      </div>
                    </div>
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                <p className="text-sm text-slate-500">No domains yet</p>
                <Link
                  href={`/admin/alternatives/domains/new?categoryId=${category.id}`}
                  className="text-sm text-emerald-600 hover:underline"
                >
                  Add your first domain
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
