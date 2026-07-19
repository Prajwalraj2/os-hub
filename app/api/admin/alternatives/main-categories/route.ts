/**
 * Admin API: Alternative Main Categories - List & Create
 * 
 * GET  /api/admin/alternatives/main-categories - List all main categories
 * POST /api/admin/alternatives/main-categories - Create a new main category
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Main categories are the top-level groupings (Tech, Design, Video, etc.)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List All Main Categories
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }

    const categories = await prisma.alternativeMainCategory.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { domains: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        icon: c.icon,
        description: c.description,
        displayOrder: c.displayOrder,
        domainCount: c._count.domains,
        createdAt: c.createdAt,
        updatedAt: c.updatedAt,
      })),
      total: categories.length,
    });
  } catch (error) {
    console.error("Failed to fetch main categories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch main categories" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create New Main Category
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    const { slug, name, icon, description, displayOrder } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "name and slug are required" },
        { status: 400 }
      );
    }

    // Check for duplicate slug
    const existing = await prisma.alternativeMainCategory.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A main category with this slug already exists" },
        { status: 409 }
      );
    }

    const category = await prisma.alternativeMainCategory.create({
      data: {
        slug,
        name,
        icon: icon || null,
        description: description || null,
        displayOrder: displayOrder ?? 100,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Main category created successfully",
        data: category,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create main category:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create main category",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
