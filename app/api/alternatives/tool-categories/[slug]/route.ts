/**
 * Public API: Single Tool Category
 * 
 * GET /api/alternatives/tool-categories/[slug] - Get a tool category with alternatives
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for viewing a single tool category.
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

    const toolCategory = await prisma.alternativeToolCategory.findUnique({
      where: { slug },
      include: {
        domain: {
          select: {
            id: true,
            slug: true,
            name: true,
            icon: true,
            mainCategory: {
              select: {
                id: true,
                slug: true,
                name: true,
                icon: true,
              },
            },
            toolCategories: {
              select: {
                id: true,
                slug: true,
                name: true,
                icon: true,
                _count: { select: { alternatives: true } },
              },
              orderBy: { displayOrder: "asc" },
            },
            _count: { select: { alternatives: true } },
          },
        },
        _count: {
          select: { alternatives: true },
        },
      },
    });

    if (!toolCategory) {
      return NextResponse.json(
        { success: false, error: "Tool category not found" },
        { status: 404 }
      );
    }

    // Get alternatives in this tool category
    const [alternatives, alternativesTotal] = await Promise.all([
      prisma.alternative.findMany({
        where: { toolCategoryId: toolCategory.id },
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
          replaces: {
            select: {
              proprietary: {
                select: { slug: true, name: true, logo: true },
              },
            },
          },
        },
      }),
      prisma.alternative.count({ where: { toolCategoryId: toolCategory.id } }),
    ]);

    const data = {
      id: toolCategory.id,
      slug: toolCategory.slug,
      name: toolCategory.name,
      icon: toolCategory.icon,
      description: toolCategory.description,
      domain: {
        id: toolCategory.domain.id,
        slug: toolCategory.domain.slug,
        name: toolCategory.domain.name,
        icon: toolCategory.domain.icon,
        mainCategory: toolCategory.domain.mainCategory,
        toolCategories: toolCategory.domain.toolCategories.map((tc) => ({
          id: tc.id,
          slug: tc.slug,
          name: tc.name,
          icon: tc.icon,
          alternativeCount: tc._count.alternatives,
        })),
        totalAlternatives: toolCategory.domain._count.alternatives,
      },
      mainCategory: toolCategory.domain.mainCategory,
      alternativeCount: toolCategory._count.alternatives,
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
    console.error("Failed to fetch tool category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tool category" },
      { status: 500 }
    );
  }
}
