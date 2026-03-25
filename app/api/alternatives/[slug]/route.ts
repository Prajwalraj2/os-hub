/**
 * Public API: Single Alternative Details
 * 
 * GET /api/alternatives/[slug] - Get full details of an alternative
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for viewing a single alternative's complete details.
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

    const alternative = await prisma.alternative.findUnique({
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
          },
        },
        toolCategory: {
          select: {
            id: true,
            slug: true,
            name: true,
            icon: true,
          },
        },
        replaces: {
          include: {
            proprietary: true,
          },
        },
        project: {
          select: {
            id: true,
            fullName: true,
            description: true,
            stars: true,
            forks: true,
            watchers: true,
            openIssues: true,
            language: true,
            topics: true,
            healthScore: true,
            healthGrade: true,
            goodFirstIssueCount: true,
            hasGoodFirstIssues: true,
            githubPushedAt: true,
          },
        },
      },
    });

    if (!alternative) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    // Get related alternatives (same domain or tool category)
    const relatedAlternatives = await prisma.alternative.findMany({
      where: {
        id: { not: alternative.id },
        OR: [
          { domainId: alternative.domainId },
          alternative.toolCategoryId
            ? { toolCategoryId: alternative.toolCategoryId }
            : {},
        ],
      },
      take: 6,
      orderBy: [{ isFeatured: "desc" }, { stars: "desc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        logo: true,
        stars: true,
        isFeatured: true,
        isVerified: true,
      },
    });

    // Transform response
    const data = {
      id: alternative.id,
      slug: alternative.slug,
      name: alternative.name,
      tagline: alternative.tagline,
      description: alternative.description,
      logo: alternative.logo,
      screenshots: alternative.screenshots,
      website: alternative.website,
      githubUrl: alternative.githubUrl,
      docsUrl: alternative.docsUrl,
      demoUrl: alternative.demoUrl,
      license: alternative.license,
      languages: alternative.languages,
      platforms: alternative.platforms,
      deploymentOptions: alternative.deploymentOptions,
      pricingModel: alternative.pricingModel,
      setupDifficulty: alternative.setupDifficulty,
      maturityLevel: alternative.maturityLevel,
      stars: alternative.stars,
      forks: alternative.forks,
      lastUpdated: alternative.lastUpdated,
      isFeatured: alternative.isFeatured,
      isVerified: alternative.isVerified,
      createdAt: alternative.createdAt,
      updatedAt: alternative.updatedAt,
      // Category info
      domain: {
        id: alternative.domain.id,
        slug: alternative.domain.slug,
        name: alternative.domain.name,
        icon: alternative.domain.icon,
        mainCategory: {
          id: alternative.domain.mainCategory.id,
          slug: alternative.domain.mainCategory.slug,
          name: alternative.domain.mainCategory.name,
          icon: alternative.domain.mainCategory.icon,
        },
      },
      toolCategory: alternative.toolCategory
        ? {
            slug: alternative.toolCategory.slug,
            name: alternative.toolCategory.name,
            icon: alternative.toolCategory.icon,
          }
        : null,
      // What it replaces
      replaces: alternative.replaces.map((r) => ({
        slug: r.proprietary.slug,
        name: r.proprietary.name,
        company: r.proprietary.company,
        logo: r.proprietary.logo,
        website: r.proprietary.website,
        matchScore: r.matchScore,
        notes: r.notes,
      })),
      // Linked GitHub project (if synced)
      project: alternative.project
        ? {
            fullName: alternative.project.fullName,
            description: alternative.project.description,
            stars: alternative.project.stars,
            forks: alternative.project.forks,
            watchers: alternative.project.watchers,
            openIssues: alternative.project.openIssues,
            language: alternative.project.language,
            topics: alternative.project.topics,
            healthScore: alternative.project.healthScore,
            healthGrade: alternative.project.healthGrade,
            goodFirstIssueCount: alternative.project.goodFirstIssueCount,
            hasGoodFirstIssues: alternative.project.hasGoodFirstIssues,
            lastPushed: alternative.project.githubPushedAt,
          }
        : null,
      // Related alternatives
      relatedAlternatives,
    };

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Failed to fetch alternative:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch alternative" },
      { status: 500 }
    );
  }
}
