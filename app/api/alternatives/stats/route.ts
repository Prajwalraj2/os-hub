/**
 * Public API: Alternatives Stats
 * 
 * GET /api/alternatives/stats - Get overall statistics
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for getting overall stats about the alternatives directory.
 * No authentication required.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      totalMainCategories,
      totalDomains,
      totalToolCategories,
      totalProprietaryTools,
      totalAlternatives,
      featuredAlternatives,
      verifiedAlternatives,
    ] = await Promise.all([
      prisma.alternativeMainCategory.count(),
      prisma.alternativeDomain.count(),
      prisma.alternativeToolCategory.count(),
      prisma.proprietaryTool.count(),
      prisma.alternative.count(),
      prisma.alternative.count({ where: { isFeatured: true } }),
      prisma.alternative.count({ where: { isVerified: true } }),
    ]);

    // Get top categories by alternative count
    const topCategories = await prisma.alternativeMainCategory.findMany({
      take: 5,
      orderBy: {
        domains: {
          _count: "desc",
        },
      },
      select: {
        slug: true,
        name: true,
        icon: true,
        _count: {
          select: { domains: true },
        },
      },
    });

    // Get top proprietary tools by alternatives count
    const topProprietaryTools = await prisma.proprietaryTool.findMany({
      take: 10,
      orderBy: {
        alternatives: {
          _count: "desc",
        },
      },
      select: {
        slug: true,
        name: true,
        logo: true,
        _count: {
          select: { alternatives: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        counts: {
          mainCategories: totalMainCategories,
          domains: totalDomains,
          toolCategories: totalToolCategories,
          proprietaryTools: totalProprietaryTools,
          alternatives: totalAlternatives,
          featuredAlternatives,
          verifiedAlternatives,
        },
        topCategories: topCategories.map((c) => ({
          slug: c.slug,
          name: c.name,
          icon: c.icon,
          domainCount: c._count.domains,
        })),
        topProprietaryTools: topProprietaryTools
          .filter((t) => t._count.alternatives > 0)
          .map((t) => ({
            slug: t.slug,
            name: t.name,
            logo: t.logo,
            alternativeCount: t._count.alternatives,
          })),
      },
    });
  } catch (error) {
    console.error("Failed to fetch stats:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
