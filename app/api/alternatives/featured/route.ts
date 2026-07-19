/**
 * Public API: Featured Alternatives
 * 
 * GET /api/alternatives/featured - Get featured alternatives
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for getting featured alternatives for homepage/highlights.
 * No authentication required.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get("limit") || "10")));
    const mainCategorySlug = searchParams.get("mainCategory");

    const where: { isFeatured: boolean; domain?: { mainCategory: { slug: string } } } = {
      isFeatured: true,
    };

    if (mainCategorySlug) {
      where.domain = {
        mainCategory: {
          slug: mainCategorySlug,
        },
      };
    }

    const alternatives = await prisma.alternative.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { stars: "desc" }],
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
        isVerified: true,
        domain: {
          select: {
            slug: true,
            name: true,
            mainCategory: {
              select: { slug: true, name: true, icon: true },
            },
          },
        },
        toolCategory: {
          select: { slug: true, name: true },
        },
        replaces: {
          take: 3,
          select: {
            proprietary: {
              select: { slug: true, name: true, logo: true },
            },
          },
        },
      },
    });

    const data = alternatives.map((alt) => ({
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
      isVerified: alt.isVerified,
      domain: {
        slug: alt.domain.slug,
        name: alt.domain.name,
      },
      mainCategory: {
        slug: alt.domain.mainCategory.slug,
        name: alt.domain.mainCategory.name,
        icon: alt.domain.mainCategory.icon,
      },
      toolCategory: alt.toolCategory,
      replaces: alt.replaces.map((r) => ({
        slug: r.proprietary.slug,
        name: r.proprietary.name,
        logo: r.proprietary.logo,
      })),
    }));

    return NextResponse.json({
      success: true,
      data,
      total: alternatives.length,
    });
  } catch (error) {
    console.error("Failed to fetch featured alternatives:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch featured alternatives" },
      { status: 500 }
    );
  }
}
