/**
 * Public API: All Categories
 * 
 * GET /api/alternatives/categories - Get all main categories with their domains
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for getting the full category hierarchy.
 * Used for navigation and browsing.
 * No authentication required.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const categories = await prisma.alternativeMainCategory.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        domains: {
          orderBy: { displayOrder: "asc" },
          include: {
            _count: {
              select: {
                alternatives: true,
                toolCategories: true,
              },
            },
          },
        },
        _count: {
          select: { domains: true },
        },
      },
    });

    // Calculate total alternatives per main category
    const data = categories.map((cat) => {
      const totalAlternatives = cat.domains.reduce(
        (sum, domain) => sum + domain._count.alternatives,
        0
      );

      return {
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        icon: cat.icon,
        description: cat.description,
        domainCount: cat._count.domains,
        alternativeCount: totalAlternatives,
        domains: cat.domains.map((domain) => ({
          id: domain.id,
          slug: domain.slug,
          name: domain.name,
          icon: domain.icon,
          description: domain.description,
          alternativeCount: domain._count.alternatives,
          toolCategoryCount: domain._count.toolCategories,
        })),
      };
    });

    return NextResponse.json({
      success: true,
      data,
      total: categories.length,
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
