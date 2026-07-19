/**
 * Public API: Alternatives - Browse & List
 * 
 * GET /api/alternatives - Browse alternatives with filters and pagination
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for browsing open source alternatives.
 * No authentication required.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    // Filters
    const search = searchParams.get("search");
    const mainCategorySlug = searchParams.get("mainCategory");
    const domainSlug = searchParams.get("domain");
    const toolCategorySlug = searchParams.get("toolCategory");
    const proprietarySlug = searchParams.get("replaces");
    const license = searchParams.get("license");
    const pricingModel = searchParams.get("pricingModel");
    const platform = searchParams.get("platform");
    const isFeatured = searchParams.get("featured");

    // Pagination
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    // Sorting
    const sortBy = searchParams.get("sortBy") || "displayOrder";
    const sortOrder = searchParams.get("sortOrder") || "asc";

    // Build where clause
    const where: Prisma.AlternativeWhereInput = {};

    // Search
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { tagline: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    // Filter by main category (through domain)
    if (mainCategorySlug) {
      where.domain = {
        mainCategory: {
          slug: mainCategorySlug,
        },
      };
    }

    // Filter by domain
    if (domainSlug) {
      where.domain = {
        ...where.domain as Prisma.AlternativeDomainWhereInput,
        slug: domainSlug,
      };
    }

    // Filter by tool category
    if (toolCategorySlug) {
      where.toolCategory = {
        slug: toolCategorySlug,
      };
    }

    // Filter by proprietary tool it replaces
    if (proprietarySlug) {
      where.replaces = {
        some: {
          proprietary: {
            slug: proprietarySlug,
          },
        },
      };
    }

    // Filter by license
    if (license) {
      where.license = license;
    }

    // Filter by pricing model
    if (pricingModel) {
      where.pricingModel = pricingModel;
    }

    // Filter by platform
    if (platform) {
      where.platforms = {
        has: platform,
      };
    }

    // Filter by featured
    if (isFeatured === "true") {
      where.isFeatured = true;
    }

    // Build order by
    const validSortFields = ["name", "stars", "createdAt", "displayOrder"];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : "displayOrder";
    const orderByDirection = sortOrder === "desc" ? "desc" : "asc";

    const orderBy: Prisma.AlternativeOrderByWithRelationInput[] = [
      { [orderByField]: orderByDirection },
    ];

    // If not sorting by name, add name as secondary sort
    if (orderByField !== "name") {
      orderBy.push({ name: "asc" });
    }

    // Execute query
    const [alternatives, total] = await Promise.all([
      prisma.alternative.findMany({
        where,
        orderBy,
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
          platforms: true,
          stars: true,
          isFeatured: true,
          isVerified: true,
          domain: {
            select: {
              id: true,
              slug: true,
              name: true,
              mainCategory: {
                select: {
                  id: true,
                  slug: true,
                  name: true,
                },
              },
            },
          },
          toolCategory: {
            select: {
              id: true,
              slug: true,
              name: true,
            },
          },
          replaces: {
            select: {
              proprietary: {
                select: {
                  id: true,
                  slug: true,
                  name: true,
                  logo: true,
                },
              },
            },
          },
        },
      }),
      prisma.alternative.count({ where }),
    ]);

    // Transform response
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
      platforms: alt.platforms,
      stars: alt.stars,
      isFeatured: alt.isFeatured,
      isVerified: alt.isVerified,
      domain: {
        slug: alt.domain.slug,
        name: alt.domain.name,
      },
      mainCategory: {
        slug: alt.domain.mainCategory.slug,
        name: alt.domain.mainCategory.name,
      },
      toolCategory: alt.toolCategory
        ? {
            slug: alt.toolCategory.slug,
            name: alt.toolCategory.name,
          }
        : null,
      replaces: alt.replaces.map((r) => ({
        slug: r.proprietary.slug,
        name: r.proprietary.name,
        logo: r.proprietary.logo,
      })),
    }));

    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
      filters: {
        search,
        mainCategory: mainCategorySlug,
        domain: domainSlug,
        toolCategory: toolCategorySlug,
        replaces: proprietarySlug,
        license,
        pricingModel,
        platform,
        featured: isFeatured === "true",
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
