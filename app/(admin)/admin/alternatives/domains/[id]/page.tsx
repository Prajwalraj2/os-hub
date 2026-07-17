/**
 * Edit Domain Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DomainForm } from "@/components/admin/alternatives/domain-form";
import { DeleteButton } from "@/components/admin/alternatives/delete-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getDomain(id: string) {
  return prisma.alternativeDomain.findUnique({
    where: { id },
    include: {
      mainCategory: true,
      _count: {
        select: { 
          toolCategories: true,
          alternatives: true,
        },
      },
      toolCategories: {
        orderBy: { displayOrder: "asc" },
        include: {
          _count: {
            select: { alternatives: true },
          },
        },
      },
    },
  });
}

async function getCategories() {
  return prisma.alternativeMainCategory.findMany({
    orderBy: { displayOrder: "asc" },
    select: { id: true, name: true },
  });
}

export default async function EditDomainPage({ params }: PageProps) {
  const { id } = await params;
  const [domain, categories] = await Promise.all([
    getDomain(id),
    getCategories(),
  ]);

  if (!domain) {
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
        <Link href="/admin/alternatives/domains" className="hover:text-slate-700">
          Domains
        </Link>
        <span>/</span>
        <span className="text-slate-900">{domain.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-3xl">
            {domain.icon || "📂"}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{domain.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">/{domain.slug}</Badge>
              <Badge variant="secondary">
                {domain.mainCategory.icon} {domain.mainCategory.name}
              </Badge>
            </div>
          </div>
        </div>

        <DeleteButton
          id={domain.id}
          name={domain.name}
          endpoint="/api/admin/alternatives/domains"
          redirectTo="/admin/alternatives/domains"
          itemType="domain"
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Tool Categories</p>
          <p className="text-2xl font-bold text-slate-900">{domain._count.toolCategories}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Alternatives</p>
          <p className="text-2xl font-bold text-slate-900">{domain._count.alternatives}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Display Order</p>
          <p className="text-2xl font-bold text-slate-900">{domain.displayOrder}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Domain Details</CardTitle>
            <CardDescription>Edit domain information</CardDescription>
          </CardHeader>
          <CardContent>
            <DomainForm domain={domain} categories={categories} mode="edit" />
          </CardContent>
        </Card>

        {/* Tool Categories */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Tool Categories</CardTitle>
              <CardDescription>Specific tool types in this domain</CardDescription>
            </div>
            <Link href={`/admin/alternatives/tool-categories/new?domainId=${domain.id}`}>
              <Badge className="bg-emerald-600 hover:bg-emerald-700 cursor-pointer">
                + Add Tool Category
              </Badge>
            </Link>
          </CardHeader>
          <CardContent>
            {domain.toolCategories.length > 0 ? (
              <div className="space-y-2">
                {domain.toolCategories.map((tc) => (
                  <Link
                    key={tc.id}
                    href={`/admin/alternatives/tool-categories/${tc.id}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{tc.icon || "🔧"}</span>
                      <div>
                        <p className="font-medium text-slate-900">{tc.name}</p>
                        <p className="text-xs text-slate-500">
                          {tc._count.alternatives} alternatives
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
                <p className="text-sm text-slate-500">No tool categories yet</p>
                <Link
                  href={`/admin/alternatives/tool-categories/new?domainId=${domain.id}`}
                  className="text-sm text-emerald-600 hover:underline"
                >
                  Add your first tool category
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
