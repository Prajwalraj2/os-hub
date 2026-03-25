/**
 * Edit Proprietary Tool Page
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProprietaryToolForm } from "@/components/admin/alternatives/proprietary-tool-form";
import { DeleteButton } from "@/components/admin/alternatives/delete-button";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getProprietaryTool(id: string) {
  return prisma.proprietaryTool.findUnique({
    where: { id },
    include: {
      _count: {
        select: { alternatives: true },
      },
      alternatives: {
        take: 10,
        include: {
          alternative: {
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
      },
    },
  });
}

export default async function EditProprietaryToolPage({ params }: PageProps) {
  const { id } = await params;
  const tool = await getProprietaryTool(id);

  if (!tool) {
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
        <Link href="/admin/alternatives/proprietary" className="hover:text-slate-700">
          Proprietary Tools
        </Link>
        <span>/</span>
        <span className="text-slate-900">{tool.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          {tool.logo ? (
            <img
              src={tool.logo}
              alt={tool.name}
              className="h-16 w-16 rounded-xl object-contain bg-slate-100 p-2"
            />
          ) : (
            <div className="h-16 w-16 rounded-xl bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-2xl">
              {tool.name[0]}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{tool.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline">/{tool.slug}</Badge>
              {tool.company && (
                <Badge variant="secondary">{tool.company}</Badge>
              )}
            </div>
          </div>
        </div>

        <DeleteButton
          id={tool.id}
          name={tool.name}
          endpoint="/api/admin/alternatives/proprietary-tools"
          redirectTo="/admin/alternatives/proprietary"
          itemType="proprietary tool"
        />
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Open Source Alternatives</p>
          <p className="text-2xl font-bold text-emerald-600">{tool._count.alternatives}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">Website</p>
          {tool.website ? (
            <a href={tool.website} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline truncate block">
              {tool.website}
            </a>
          ) : (
            <p className="text-slate-400">Not set</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Tool Details</CardTitle>
            <CardDescription>Edit proprietary tool information</CardDescription>
          </CardHeader>
          <CardContent>
            <ProprietaryToolForm tool={tool} mode="edit" />
          </CardContent>
        </Card>

        {/* Alternatives that replace this tool */}
        <Card>
          <CardHeader>
            <CardTitle>Open Source Alternatives</CardTitle>
            <CardDescription>Tools that can replace {tool.name}</CardDescription>
          </CardHeader>
          <CardContent>
            {tool.alternatives.length > 0 ? (
              <div className="space-y-2">
                {tool.alternatives.map((link) => (
                  <Link
                    key={link.id}
                    href={`/admin/alternatives/items/${link.alternative.id}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {link.alternative.logo ? (
                        <img
                          src={link.alternative.logo}
                          alt={link.alternative.name}
                          className="h-8 w-8 rounded object-contain bg-slate-100 p-0.5"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm">
                          {link.alternative.name[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-slate-900">{link.alternative.name}</p>
                        <p className="text-xs text-slate-500">
                          ⭐ {link.alternative.stars?.toLocaleString() || 0}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {link.alternative.isFeatured && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">Featured</span>
                      )}
                      <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </Link>
                ))}
                {tool._count.alternatives > 10 && (
                  <p className="text-sm text-slate-500 text-center pt-2">
                    And {tool._count.alternatives - 10} more...
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                <p className="text-sm text-slate-500">No alternatives linked yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Link alternatives from the Alternatives page
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
