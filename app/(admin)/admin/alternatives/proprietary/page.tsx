/**
 * Admin Proprietary Tools List Page
 * 
 * Lists all proprietary tools with CRUD actions.
 */

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

async function getProprietaryTools() {
  return prisma.proprietaryTool.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: { alternatives: true },
      },
    },
  });
}

export default async function AdminProprietaryToolsPage() {
  const tools = await getProprietaryTools();

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/admin/alternatives" className="hover:text-slate-700">
          Alternatives
        </Link>
        <span>/</span>
        <span className="text-slate-900">Proprietary Tools</span>
      </nav>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proprietary Tools</h1>
          <p className="text-slate-500">
            Commercial tools that have open source alternatives ({tools.length} total)
          </p>
        </div>
        <Link href="/admin/alternatives/proprietary/new">
          <Button className="bg-emerald-600 hover:bg-emerald-700">
            <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add Proprietary Tool
          </Button>
        </Link>
      </div>

      {/* Tools Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tools.map((tool) => (
          <Link key={tool.id} href={`/admin/alternatives/proprietary/${tool.id}`}>
            <Card className="h-full transition-all hover:shadow-md hover:border-emerald-200">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  {tool.logo ? (
                    <img
                      src={tool.logo}
                      alt={tool.name}
                      className="h-12 w-12 rounded-lg object-contain bg-slate-100 p-1"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-lg">
                      {tool.name[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{tool.name}</CardTitle>
                    <p className="text-xs text-slate-500 truncate">/{tool.slug}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {tool.description && (
                  <p className="text-sm text-slate-600 line-clamp-2 mb-3">
                    {tool.description}
                  </p>
                )}
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {tool._count.alternatives} alternatives
                  </Badge>
                  {tool.company && (
                    <span className="text-xs text-slate-500">{tool.company}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}

        {tools.length === 0 && (
          <div className="col-span-full rounded-lg border border-dashed border-slate-300 p-8 text-center">
            <p className="text-slate-500">No proprietary tools yet</p>
            <Link href="/admin/alternatives/proprietary/new">
              <Button variant="outline" className="mt-4">
                Add your first proprietary tool
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
