/**
 * Create New Alternative Page
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlternativeForm } from "@/components/admin/alternatives/alternative-form";

interface PageProps {
  searchParams: Promise<{ toolCategoryId?: string; domainId?: string }>;
}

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
            select: { id: true, name: true },
          },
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

async function getProprietaryTools() {
  return prisma.proprietaryTool.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
    },
  });
}

async function getProjects() {
  return prisma.project.findMany({
    take: 100,
    orderBy: { stars: "desc" },
    select: {
      id: true,
      fullName: true,
    },
  });
}

export default async function NewAlternativePage({ searchParams }: PageProps) {
  const { toolCategoryId, domainId } = await searchParams;
  const [toolCategories, domains, proprietaryTools, projects] = await Promise.all([
    getToolCategories(),
    getDomains(),
    getProprietaryTools(),
    getProjects(),
  ]);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/admin/alternatives" className="hover:text-foreground">
          Alternatives
        </Link>
        <span>/</span>
        <Link href="/admin/alternatives/items" className="hover:text-foreground">
          All Alternatives
        </Link>
        <span>/</span>
        <span className="text-foreground">New</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Add Alternative</h1>
        <p className="text-muted-foreground">Add a new open source alternative to the database</p>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>Alternative Details</CardTitle>
          <CardDescription>
            Fill in the details for the open source alternative. Required fields are marked with *.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlternativeForm 
            toolCategories={toolCategories}
            domains={domains}
            proprietaryTools={proprietaryTools}
            projects={projects}
            defaultToolCategoryId={toolCategoryId}
            defaultDomainId={domainId}
            mode="create" 
          />
        </CardContent>
      </Card>
    </div>
  );
}
