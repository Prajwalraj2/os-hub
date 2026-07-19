/**
 * Public API: Single Proprietary Tool
 * 
 * GET /api/alternatives/proprietary/[slug] - Get a proprietary tool with its alternatives
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for viewing a proprietary tool and all its open source alternatives.
 * This is the "Find alternatives to X" page.
 * No authentication required.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);

    // Pagination
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    const proprietaryTool = await prisma.proprietaryTool.findUnique({
      where: { slug },
      include: {
        _count: {
          select: { alternatives: true },
        },
      },
    });

    if (!proprietaryTool) {
      return NextResponse.json(
        { success: false, error: "Proprietary tool not found" },
        { status: 404 }
      );
    }

    // Get alternatives that replace this tool
    const [alternativeLinks, alternativesTotal] = await Promise.all([
      prisma.alternativeReplaces.findMany({
        where: { proprietaryId: proprietaryTool.id },
        orderBy: [
          { matchScore: "desc" },
          { alternative: { isFeatured: "desc" } },
          { alternative: { stars: "desc" } },
        ],
        skip: (page - 1) * limit,
        take: limit,
        include: {
          alternative: {
            select: {
              id: true,
              slug: true,
              name: true,
              tagline: true,
              description: true,
              logo: true,
              website: true,
              githubUrl: true,
              license: true,
              pricingModel: true,
              platforms: true,
              setupDifficulty: true,
              maturityLevel: true,
              stars: true,
              isFeatured: true,
              isVerified: true,
              domain: {
                select: {
                  slug: true,
                  name: true,
                  mainCategory: {
                    select: { slug: true, name: true },
                  },
                },
              },
              toolCategory: {
                select: { slug: true, name: true },
              },
            },
          },
        },
      }),
      prisma.alternativeReplaces.count({
        where: { proprietaryId: proprietaryTool.id },
      }),
    ]);

    const data = {
      id: proprietaryTool.id,
      slug: proprietaryTool.slug,
      name: proprietaryTool.name,
      company: proprietaryTool.company,
      logo: proprietaryTool.logo,
      website: proprietaryTool.website,
      description: proprietaryTool.description,
      alternativeCount: proprietaryTool._count.alternatives,
      alternatives: alternativeLinks.map((link) => ({
        id: link.alternative.id,
        slug: link.alternative.slug,
        name: link.alternative.name,
        tagline: link.alternative.tagline,
        description: link.alternative.description,
        logo: link.alternative.logo,
        website: link.alternative.website,
        githubUrl: link.alternative.githubUrl,
        license: link.alternative.license,
        pricingModel: link.alternative.pricingModel,
        platforms: link.alternative.platforms,
        setupDifficulty: link.alternative.setupDifficulty,
        maturityLevel: link.alternative.maturityLevel,
        stars: link.alternative.stars,
        isFeatured: link.alternative.isFeatured,
        isVerified: link.alternative.isVerified,
        matchScore: link.matchScore,
        notes: link.notes,
        domain: link.alternative.domain,
        mainCategory: link.alternative.domain.mainCategory,
        toolCategory: link.alternative.toolCategory,
      })),
      pagination: {
        page,
        limit,
        total: alternativesTotal,
        totalPages: Math.ceil(alternativesTotal / limit),
        hasMore: page * limit < alternativesTotal,
      },
    };

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Failed to fetch proprietary tool:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch proprietary tool" },
      { status: 500 }
    );
  }
}
