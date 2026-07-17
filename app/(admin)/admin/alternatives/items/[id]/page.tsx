/**
 * Edit Alternative Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlternativeForm } from "@/components/admin/alternatives/alternative-form";
import { DeleteButton } from "@/components/admin/alternatives/delete-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getAlternative(id: string) {
  return prisma.alternative.findUnique({
    where: { id },
    include: {
      toolCategory: {
        include: {
          domain: {
            include: {
              mainCategory: true,
            },
          },
        },
      },
      domain: {
        include: {
          mainCategory: true,
        },
      },
      project: {
        select: {
          id: true,
          fullName: true,
          stars: true,
        },
      },
      replaces: {
        include: {
          proprietary: {
            select: {
              id: true,
              name: true,
              logo: true,
            },
          },
        },
      },
    },
  });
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

export default async function EditAlternativePage({ params }: PageProps) {
  const { id } = await params;
  const [alternative, toolCategories, domains, proprietaryTools, projects] = await Promise.all([
    getAlternative(id),
    getToolCategories(),
    getDomains(),
    getProprietaryTools(),
    getProjects(),
  ]);

  if (!alternative) {
    notFound();
  }

  const categoryPath = alternative.toolCategory 
    ? `${alternative.toolCategory.domain.mainCategory.name} → ${alternative.toolCategory.domain.name} → ${alternative.toolCategory.name}`
    : `${alternative.domain.mainCategory.name} → ${alternative.domain.name}`;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/alternatives" className="hover:text-slate-700">
          Alternatives
        </Link>
        <span>/</span>
        <Link href="/admin/alternatives/items" className="hover:text-slate-700">
          All Alternatives
        </Link>
        <span>/</span>
        <span className="text-slate-900">{alternative.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {alternative.logo ? (
            <img
              src={alternative.logo}
              alt={alternative.name}
              className="h-16 w-16 rounded-xl object-contain bg-slate-100 p-2"
            />
          ) : (
            <div className="h-16 w-16 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-2xl">
              {alternative.name[0]}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{alternative.name}</h1>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <Badge variant="outline">/{alternative.slug}</Badge>
              {alternative.isFeatured && (
                <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                  Featured
                </Badge>
              )}
              {alternative.license && (
                <Badge variant="secondary">{alternative.license}</Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {alternative.website && (
            <a
              href={alternative.website}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
            >
              <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </a>
          )}
          {alternative.githubUrl && (
            <a
              href={alternative.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
            >
              <svg className="h-5 w-5 text-slate-600" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
              </svg>
            </a>
          )}
          <DeleteButton
            id={alternative.id}
            name={alternative.name}
            endpoint="/api/admin/alternatives/items"
            redirectTo="/admin/alternatives/items"
            itemType="alternative"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">GitHub Stars</p>
          <p className="text-2xl font-bold text-slate-900">
            {alternative.stars?.toLocaleString() || "N/A"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">GitHub Forks</p>
          <p className="text-2xl font-bold text-slate-900">
            {alternative.forks?.toLocaleString() || "N/A"}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Replaces</p>
          <p className="text-2xl font-bold text-emerald-600">{alternative.replaces.length} tools</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Category Path</p>
          <p className="text-sm font-medium text-slate-900 truncate">{categoryPath}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Edit Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Alternative Details</CardTitle>
              <CardDescription>Edit alternative information</CardDescription>
            </CardHeader>
            <CardContent>
              <AlternativeForm 
                alternative={alternative} 
                toolCategories={toolCategories}
                domains={domains}
                proprietaryTools={proprietaryTools}
                projects={projects}
                mode="edit" 
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Replaces */}
          <Card>
            <CardHeader>
              <CardTitle>Replaces</CardTitle>
              <CardDescription>Proprietary tools this replaces</CardDescription>
            </CardHeader>
            <CardContent>
              {alternative.replaces.length > 0 ? (
                <div className="space-y-2">
                  {alternative.replaces.map((link) => (
                    <Link
                      key={link.id}
                      href={`/admin/alternatives/proprietary/${link.proprietary.id}`}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 p-2 hover:bg-slate-50 transition-colors"
                    >
                      {link.proprietary.logo ? (
                        <img
                          src={link.proprietary.logo}
                          alt={link.proprietary.name}
                          className="h-8 w-8 rounded object-contain bg-slate-100 p-0.5"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm">
                          {link.proprietary.name[0]}
                        </div>
                      )}
                      <span className="font-medium text-slate-900 text-sm">
                        {link.proprietary.name}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No proprietary tools linked</p>
              )}
            </CardContent>
          </Card>

          {/* Linked Project */}
          {alternative.project && (
            <Card>
              <CardHeader>
                <CardTitle>Linked Project</CardTitle>
                <CardDescription>OS Hub project connection</CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href={`/admin/projects/${alternative.project.id}`}
                  className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-slate-900">{alternative.project.fullName}</p>
                    <p className="text-xs text-slate-500">⭐ {alternative.project.stars.toLocaleString()}</p>
                  </div>
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Quick Info */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alternative.platforms && alternative.platforms.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">Platforms</p>
                  <div className="flex flex-wrap gap-1">
                    {alternative.platforms.map((p) => (
                      <Badge key={p} variant="outline" className="text-xs">
                        {p}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {alternative.languages && alternative.languages.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">Languages</p>
                  <div className="flex flex-wrap gap-1">
                    {alternative.languages.map((l) => (
                      <Badge key={l} variant="secondary" className="text-xs">
                        {l}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {alternative.setupDifficulty && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">Setup Difficulty</p>
                  <Badge variant="outline" className="capitalize">{alternative.setupDifficulty}</Badge>
                </div>
              )}
              {alternative.maturityLevel && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">Maturity</p>
                  <Badge variant="outline" className="capitalize">{alternative.maturityLevel}</Badge>
                </div>
              )}
              {alternative.pricingModel && (
                <div>
                  <p className="text-xs text-slate-500 mb-1">Pricing</p>
                  <Badge variant="outline" className="capitalize">{alternative.pricingModel}</Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
