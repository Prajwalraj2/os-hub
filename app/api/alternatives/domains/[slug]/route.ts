/**
 * Public API: Single Domain
 * 
 * GET /api/alternatives/domains/[slug] - Get a domain with tool categories and alternatives
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for viewing a single domain.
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

    // Pagination for alternatives
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const toolCategorySlug = searchParams.get("toolCategory");

    const domain = await prisma.alternativeDomain.findUnique({
      where: { slug },
      include: {
        mainCategory: {
          select: {
            id: true,
            slug: true,
            name: true,
            icon: true,
          },
        },
        toolCategories: {
          orderBy: { displayOrder: "asc" },
          include: {
            _count: {
              select: { alternatives: true },
            },
          },
        },
        _count: {
          select: {
            alternatives: true,
            toolCategories: true,
          },
        },
      },
    });

    if (!domain) {
      return NextResponse.json(
        { success: false, error: "Domain not found" },
        { status: 404 }
      );
    }

    // Build where clause for alternatives
    const alternativesWhere: { domainId: string; toolCategory?: { slug: string } } = {
      domainId: domain.id,
    };

    if (toolCategorySlug) {
      alternativesWhere.toolCategory = { slug: toolCategorySlug };
    }

    // Get alternatives in this domain
    const [alternatives, alternativesTotal] = await Promise.all([
      prisma.alternative.findMany({
        where: alternativesWhere,
        orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }, { stars: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          slug: true,
          name: true,
          tagline: true,
          logo: true,
          website: true,
          githubUrl: true,
          license: true,
          pricingModel: true,
          stars: true,
          isFeatured: true,
          isVerified: true,
          toolCategory: {
            select: { slug: true, name: true },
          },
          replaces: {
            select: {
              proprietary: {
                select: { slug: true, name: true, logo: true },
              },
            },
          },
        },
      }),
      prisma.alternative.count({ where: alternativesWhere }),
    ]);

    const data = {
      id: domain.id,
      slug: domain.slug,
      name: domain.name,
      icon: domain.icon,
      description: domain.description,
      mainCategory: domain.mainCategory,
      alternativeCount: domain._count.alternatives,
      toolCategoryCount: domain._count.toolCategories,
      toolCategories: domain.toolCategories.map((tc) => ({
        id: tc.id,
        slug: tc.slug,
        name: tc.name,
        icon: tc.icon,
        description: tc.description,
        alternativeCount: tc._count.alternatives,
      })),
      alternatives: alternatives.map((alt) => ({
        id: alt.id,
        slug: alt.slug,
        name: alt.name,
        tagline: alt.tagline,
        logo: alt.logo,
        website: alt.website,
        githubUrl: alt.githubUrl,
        license: alt.license,
        pricingModel: alt.pricingModel,
        stars: alt.stars,
        isFeatured: alt.isFeatured,
        isVerified: alt.isVerified,
        toolCategory: alt.toolCategory,
        replaces: alt.replaces.map((r) => ({
          slug: r.proprietary.slug,
          name: r.proprietary.name,
          logo: r.proprietary.logo,
        })),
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
    console.error("Failed to fetch domain:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch domain" },
      { status: 500 }
    );
  }
}
