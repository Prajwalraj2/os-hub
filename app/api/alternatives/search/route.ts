/**
 * Public API: Search Alternatives
 * 
 * GET /api/alternatives/search - Search across alternatives and proprietary tools
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for searching. Searches both alternatives and proprietary tools.
 * No authentication required.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const limit = Math.min(20, Math.max(1, parseInt(searchParams.get("limit") || "10")));

    if (!query || query.trim().length < 2) {
      return NextResponse.json({
        success: true,
        data: {
          alternatives: [],
          proprietaryTools: [],
        },
        message: "Query must be at least 2 characters",
      });
    }

    const searchTerm = query.trim();

    // Search alternatives
    const alternatives = await prisma.alternative.findMany({
      where: {
        OR: [
          { name: { contains: searchTerm, mode: "insensitive" } },
          { tagline: { contains: searchTerm, mode: "insensitive" } },
          { description: { contains: searchTerm, mode: "insensitive" } },
        ],
      },
      orderBy: [{ isFeatured: "desc" }, { stars: "desc" }],
      take: limit,
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        logo: true,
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
      },
    });

    // Search proprietary tools
    const proprietaryTools = await prisma.proprietaryTool.findMany({
      where: {
        OR: [
          { name: { contains: searchTerm, mode: "insensitive" } },
          { company: { contains: searchTerm, mode: "insensitive" } },
          { description: { contains: searchTerm, mode: "insensitive" } },
        ],
      },
      orderBy: {
        alternatives: {
          _count: "desc",
        },
      },
      take: limit,
      select: {
        id: true,
        slug: true,
        name: true,
        company: true,
        logo: true,
        _count: {
          select: { alternatives: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        alternatives: alternatives.map((alt) => ({
          type: "alternative",
          id: alt.id,
          slug: alt.slug,
          name: alt.name,
          tagline: alt.tagline,
          logo: alt.logo,
          stars: alt.stars,
          isFeatured: alt.isFeatured,
          isVerified: alt.isVerified,
          domain: alt.domain,
          mainCategory: alt.domain.mainCategory,
        })),
        proprietaryTools: proprietaryTools.map((tool) => ({
          type: "proprietary",
          id: tool.id,
          slug: tool.slug,
          name: tool.name,
          company: tool.company,
          logo: tool.logo,
          alternativeCount: tool._count.alternatives,
        })),
      },
      query: searchTerm,
    });
  } catch (error) {
    console.error("Failed to search:", error);
    return NextResponse.json(
      { success: false, error: "Failed to search" },
      { status: 500 }
    );
  }
}
