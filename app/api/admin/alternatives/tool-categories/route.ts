/**
 * Admin API: Alternative Tool Categories - List & Create
 * 
 * GET  /api/admin/alternatives/tool-categories - List all tool categories
 * POST /api/admin/alternatives/tool-categories - Create a new tool category
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Tool categories are optional third-level groupings (IDEs, API Tools, etc.)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List All Tool Categories
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const domainId = searchParams.get("domainId");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }

    if (domainId) {
      where.domainId = domainId;
    }

    const toolCategories = await prisma.alternativeToolCategory.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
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
        _count: {
          select: { alternatives: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: toolCategories.map((tc) => ({
        id: tc.id,
        slug: tc.slug,
        name: tc.name,
        icon: tc.icon,
        description: tc.description,
        displayOrder: tc.displayOrder,
        domainId: tc.domainId,
        domainSlug: tc.domain.slug,
        domainName: tc.domain.name,
        mainCategoryId: tc.domain.mainCategory.id,
        mainCategorySlug: tc.domain.mainCategory.slug,
        mainCategoryName: tc.domain.mainCategory.name,
        alternativeCount: tc._count.alternatives,
        createdAt: tc.createdAt,
        updatedAt: tc.updatedAt,
      })),
      total: toolCategories.length,
    });
  } catch (error) {
    console.error("Failed to fetch tool categories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tool categories" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create New Tool Category
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    const { slug, name, domainId, icon, description, displayOrder } = body;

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

    // Check for duplicate slug
    const existing = await prisma.alternativeToolCategory.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A tool category with this slug already exists" },
        { status: 409 }
      );
    }

    const toolCategory = await prisma.alternativeToolCategory.create({
      data: {
        slug,
        name,
        domainId,
        icon: icon || null,
        description: description || null,
        displayOrder: displayOrder ?? 100,
      },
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
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Tool category created successfully",
        data: {
          ...toolCategory,
          domainSlug: toolCategory.domain.slug,
          domainName: toolCategory.domain.name,
          mainCategorySlug: toolCategory.domain.mainCategory.slug,
          mainCategoryName: toolCategory.domain.mainCategory.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create tool category:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create tool category",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
