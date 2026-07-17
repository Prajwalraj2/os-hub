/**
 * Public API: Single Main Category
 * 
 * GET /api/alternatives/categories/[slug] - Get a main category with its domains
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Public endpoint for viewing a single main category.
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

    const category = await prisma.alternativeMainCategory.findUnique({
      where: { slug },
      include: {
        domains: {
          orderBy: { displayOrder: "asc" },
          include: {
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
        },
        _count: {
          select: { domains: true },
        },
      },
    });

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    // Get featured alternatives in this category
    const featuredAlternatives = await prisma.alternative.findMany({
      where: {
        isFeatured: true,
        domain: {
          mainCategoryId: category.id,
        },
      },
      take: 6,
      orderBy: { stars: "desc" },
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        logo: true,
        stars: true,
        isVerified: true,
        domain: {
          select: { slug: true, name: true },
        },
      },
    });

    // Calculate total alternatives
    const totalAlternatives = category.domains.reduce(
      (sum, domain) => sum + domain._count.alternatives,
      0
    );

    const data = {
      id: category.id,
      slug: category.slug,
      name: category.name,
      icon: category.icon,
      description: category.description,
      domainCount: category._count.domains,
      alternativeCount: totalAlternatives,
      domains: category.domains.map((domain) => ({
        id: domain.id,
        slug: domain.slug,
        name: domain.name,
        icon: domain.icon,
        description: domain.description,
        alternativeCount: domain._count.alternatives,
        toolCategoryCount: domain._count.toolCategories,
        toolCategories: domain.toolCategories.map((tc) => ({
          id: tc.id,
          slug: tc.slug,
          name: tc.name,
          icon: tc.icon,
          alternativeCount: tc._count.alternatives,
        })),
      })),
      featuredAlternatives,
    };

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Failed to fetch category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch category" },
      { status: 500 }
    );
  }
}
