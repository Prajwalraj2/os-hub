/**
 * Admin API: Alternative Domains - List & Create
 * 
 * GET  /api/admin/alternatives/domains - List all domains
 * POST /api/admin/alternatives/domains - Create a new domain
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Domains are the second-level groupings (Web Dev, DevOps, UI/UX, etc.)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List All Domains
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const mainCategoryId = searchParams.get("mainCategoryId");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }

    if (mainCategoryId) {
      where.mainCategoryId = mainCategoryId;
    }

    const domains = await prisma.alternativeDomain.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        mainCategory: {
          select: { id: true, slug: true, name: true },
        },
        _count: {
          select: { toolCategories: true, alternatives: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: domains.map((d) => ({
        id: d.id,
        slug: d.slug,
        name: d.name,
        icon: d.icon,
        description: d.description,
        displayOrder: d.displayOrder,
        mainCategoryId: d.mainCategoryId,
        mainCategorySlug: d.mainCategory.slug,
        mainCategoryName: d.mainCategory.name,
        toolCategoryCount: d._count.toolCategories,
        alternativeCount: d._count.alternatives,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
      })),
      total: domains.length,
    });
  } catch (error) {
    console.error("Failed to fetch domains:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch domains" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create New Domain
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    const { slug, name, mainCategoryId, icon, description, displayOrder } = body;

    if (!name || !slug || !mainCategoryId) {
      return NextResponse.json(
        { success: false, error: "name, slug, and mainCategoryId are required" },
        { status: 400 }
      );
    }

    // Check main category exists
    const mainCategory = await prisma.alternativeMainCategory.findUnique({
      where: { id: mainCategoryId },
    });

    if (!mainCategory) {
      return NextResponse.json(
        { success: false, error: "Main category not found" },
        { status: 404 }
      );
    }

    // Check for duplicate slug
    const existing = await prisma.alternativeDomain.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A domain with this slug already exists" },
        { status: 409 }
      );
    }

    const domain = await prisma.alternativeDomain.create({
      data: {
        slug,
        name,
        mainCategoryId,
        icon: icon || null,
        description: description || null,
        displayOrder: displayOrder ?? 100,
      },
      include: {
        mainCategory: {
          select: { id: true, slug: true, name: true },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Domain created successfully",
        data: {
          ...domain,
          mainCategorySlug: domain.mainCategory.slug,
          mainCategoryName: domain.mainCategory.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create domain:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create domain",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
