/**
 * Create New Tool Category Page
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ToolCategoryForm } from "@/components/admin/alternatives/tool-category-form";

interface PageProps {
  searchParams: Promise<{ domainId?: string }>;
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

export default async function NewToolCategoryPage({ searchParams }: PageProps) {
  const { domainId } = await searchParams;
  const domains = await getDomains();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/alternatives" className="hover:text-foreground">
          Alternatives
        </Link>
        <span>/</span>
        <Link href="/admin/alternatives/tool-categories" className="hover:text-foreground">
          Tool Categories
        </Link>
        <span>/</span>
        <span className="text-foreground">New</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Create Tool Category</h1>
        <p className="text-muted-foreground">Add a new tool category under a domain</p>
      </div>

      {/* Form */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Tool Category Details</CardTitle>
          <CardDescription>
            Tool categories are specific tool types like IDE, Terminal, API Tools, etc.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ToolCategoryForm 
            domains={domains} 
            defaultDomainId={domainId}
            mode="create" 
          />
        </CardContent>
      </Card>
    </div>
  );
}
