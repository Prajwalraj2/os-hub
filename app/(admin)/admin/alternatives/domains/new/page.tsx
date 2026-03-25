/**
 * Create New Domain Page
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DomainForm } from "@/components/admin/alternatives/domain-form";

interface PageProps {
  searchParams: Promise<{ categoryId?: string }>;
}

async function getCategories() {
  return prisma.alternativeMainCategory.findMany({
    orderBy: { displayOrder: "asc" },
    select: { id: true, name: true },
  });
}

export default async function NewDomainPage({ searchParams }: PageProps) {
  const { categoryId } = await searchParams;
  const categories = await getCategories();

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
        <span className="text-slate-900">New</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create Domain</h1>
        <p className="text-slate-500">Add a new domain under a main category</p>
      </div>

      {/* Form */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Domain Details</CardTitle>
          <CardDescription>
            Domains are sub-categories like Web Development, DevOps, etc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DomainForm 
            categories={categories} 
            defaultCategoryId={categoryId}
            mode="create" 
          />
        </CardContent>
      </Card>
    </div>
  );
}
