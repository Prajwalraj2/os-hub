/**
 * Admin API: Alternatives - List & Create
 * 
 * GET  /api/admin/alternatives/items - List all alternatives
 * POST /api/admin/alternatives/items - Create a new alternative
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Alternatives are the open source tools (Hoppscotch, Penpot, etc.)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List All Alternatives
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const domainId = searchParams.get("domainId");
    const toolCategoryId = searchParams.get("toolCategoryId");
    const isFeatured = searchParams.get("isFeatured");
    const isVerified = searchParams.get("isVerified");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
        { tagline: { contains: search, mode: "insensitive" } },
      ];
    }

    if (domainId) {
      where.domainId = domainId;
    }

    if (toolCategoryId) {
      where.toolCategoryId = toolCategoryId;
    }

    if (isFeatured === "true") {
      where.isFeatured = true;
    } else if (isFeatured === "false") {
      where.isFeatured = false;
    }

    if (isVerified === "true") {
      where.isVerified = true;
    } else if (isVerified === "false") {
      where.isVerified = false;
    }

    const [alternatives, total] = await Promise.all([
      prisma.alternative.findMany({
        where,
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        skip: (page - 1) * limit,
        take: limit,
        include: {
          domain: {
            select: {
              id: true,
              slug: true,
              name: true,
              mainCategory: {
                select: { id: true, slug: true, name: true },
              },
            },
          },
          toolCategory: {
            select: { id: true, slug: true, name: true },
          },
          replaces: {
            include: {
              proprietary: {
                select: { id: true, slug: true, name: true, logo: true },
              },
            },
          },
        },
      }),
      prisma.alternative.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: alternatives.map((a) => ({
        id: a.id,
        slug: a.slug,
        name: a.name,
        tagline: a.tagline,
        logo: a.logo,
        website: a.website,
        githubUrl: a.githubUrl,
        license: a.license,
        pricingModel: a.pricingModel,
        stars: a.stars,
        isFeatured: a.isFeatured,
        isVerified: a.isVerified,
        displayOrder: a.displayOrder,
        domainId: a.domainId,
        domainSlug: a.domain.slug,
        domainName: a.domain.name,
        mainCategoryId: a.domain.mainCategory.id,
        mainCategorySlug: a.domain.mainCategory.slug,
        mainCategoryName: a.domain.mainCategory.name,
        toolCategoryId: a.toolCategoryId,
        toolCategorySlug: a.toolCategory?.slug || null,
        toolCategoryName: a.toolCategory?.name || null,
        replaces: a.replaces.map((r) => ({
          id: r.proprietary.id,
          slug: r.proprietary.slug,
          name: r.proprietary.name,
          logo: r.proprietary.logo,
        })),
        createdAt: a.createdAt,
        updatedAt: a.updatedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    console.error("Failed to fetch alternatives:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch alternatives" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create New Alternative
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    const {
      slug,
      name,
      domainId,
      tagline,
      description,
      logo,
      screenshots,
      website,
      githubUrl,
      docsUrl,
      demoUrl,
      projectId,
      toolCategoryId,
      license,
      languages,
      platforms,
      deploymentOptions,
      pricingModel,
      setupDifficulty,
      maturityLevel,
      stars,
      forks,
      lastUpdated,
      isFeatured,
      isVerified,
      displayOrder,
      replacesIds,
    } = body;

    if (!name || !slug || !domainId) {
      return NextResponse.json(
        { success: false, error: "name, slug, and domainId are required" },
        { status: 400 }
      );
    }

    // Check domain exists
    const domain = await prisma.alternativeDomain.findUnique({
      where: { id: domainId },
    });

    if (!domain) {
      return NextResponse.json(
        { success: false, error: "Domain not found" },
        { status: 404 }
      );
    }

    // Check tool category exists if provided
    if (toolCategoryId) {
      const toolCategory = await prisma.alternativeToolCategory.findUnique({
        where: { id: toolCategoryId },
      });

      if (!toolCategory) {
        return NextResponse.json(
          { success: false, error: "Tool category not found" },
          { status: 404 }
        );
      }
    }

    // Check for duplicate slug
    const existing = await prisma.alternative.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "An alternative with this slug already exists" },
        { status: 409 }
      );
    }

    // Check project exists if provided
    if (projectId) {
      const project = await prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        return NextResponse.json(
          { success: false, error: "Project not found" },
          { status: 404 }
        );
      }
    }

    // Create alternative with replaces links in a transaction
    const alternative = await prisma.$transaction(async (tx) => {
      const created = await tx.alternative.create({
        data: {
          slug,
          name,
          domainId,
          tagline: tagline || null,
          description: description || null,
          logo: logo || null,
          screenshots: screenshots || [],
          website: website || null,
          githubUrl: githubUrl || null,
          docsUrl: docsUrl || null,
          demoUrl: demoUrl || null,
          projectId: projectId || null,
          toolCategoryId: toolCategoryId || null,
          license: license || null,
          languages: languages || [],
          platforms: platforms || [],
          deploymentOptions: deploymentOptions || [],
          pricingModel: pricingModel || null,
          setupDifficulty: setupDifficulty || null,
          maturityLevel: maturityLevel || null,
          stars: stars || null,
          forks: forks || null,
          lastUpdated: lastUpdated ? new Date(lastUpdated) : null,
          isFeatured: isFeatured ?? false,
          isVerified: isVerified ?? false,
          displayOrder: displayOrder ?? 100,
        },
      });

      // Create replaces links if provided
      if (replacesIds && replacesIds.length > 0) {
        await tx.alternativeReplaces.createMany({
          data: replacesIds.map((proprietaryId: string) => ({
            alternativeId: created.id,
            proprietaryId,
          })),
        });
      }

      return created;
    });

    // Fetch the full alternative with relations
    const fullAlternative = await prisma.alternative.findUnique({
      where: { id: alternative.id },
      include: {
        domain: {
          select: {
            id: true,
            slug: true,
            name: true,
            mainCategory: {
              select: { id: true, slug: true, name: true },
            },
          },
        },
        toolCategory: {
          select: { id: true, slug: true, name: true },
        },
        replaces: {
          include: {
            proprietary: {
              select: { id: true, slug: true, name: true, logo: true },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Alternative created successfully",
        data: fullAlternative,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create alternative:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create alternative",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
