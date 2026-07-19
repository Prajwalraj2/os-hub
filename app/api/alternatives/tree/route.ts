/**
 * API Route: Alternatives Category Tree
 *
 * GET /api/alternatives/tree
 *
 * Returns the full 3-level taxonomy — Main Category → Domain → Tool Category —
 * with an alternative count at each node. Drives the faceted drill-down on the
 * Alternatives explorer (one fetch, drilled client-side).
 *
 * A main category's count is the sum of its domains' counts; a domain's count
 * includes every alternative in it (tool-category ones too, since each
 * alternative always has a domain).
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.alternativeMainCategory.findMany({
      orderBy: { displayOrder: "asc" },
      select: {
        id: true,
        slug: true,
        name: true,
        icon: true,
        domains: {
          orderBy: { displayOrder: "asc" },
          select: {
            id: true,
            slug: true,
            name: true,
            icon: true,
            _count: { select: { alternatives: true } },
            toolCategories: {
              orderBy: { displayOrder: "asc" },
              select: {
                id: true,
                slug: true,
                name: true,
                icon: true,
                _count: { select: { alternatives: true } },
              },
            },
          },
        },
      },
    });

    const data = categories.map((c) => {
      const domains = c.domains.map((d) => ({
        id: d.id,
        slug: d.slug,
        name: d.name,
        icon: d.icon,
        alternativeCount: d._count.alternatives,
        toolCategories: d.toolCategories.map((t) => ({
          id: t.id,
          slug: t.slug,
          name: t.name,
          icon: t.icon,
          alternativeCount: t._count.alternatives,
        })),
      }));
      return {
        id: c.id,
        slug: c.slug,
        name: c.name,
        icon: c.icon,
        alternativeCount: domains.reduce((a, d) => a + d.alternativeCount, 0),
        domains,
      };
    });

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Failed to build alternatives tree:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch alternatives tree" },
      { status: 500 }
    );
  }
}
