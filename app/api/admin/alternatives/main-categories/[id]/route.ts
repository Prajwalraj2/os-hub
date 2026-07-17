/**
 * Admin API: Single Main Category Operations
 * 
 * GET    /api/admin/alternatives/main-categories/[id] - Get category details
 * PATCH  /api/admin/alternatives/main-categories/[id] - Update category
 * DELETE /api/admin/alternatives/main-categories/[id] - Delete category
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual main categories.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════
// GET - Get Main Category Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const category = await prisma.alternativeMainCategory.findUnique({
      where: { id },
      include: {
        domains: {
          orderBy: { displayOrder: "asc" },
          include: {
            _count: {
              select: { toolCategories: true, alternatives: true },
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
        { success: false, error: "Main category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: category.id,
        slug: category.slug,
        name: category.name,
        icon: category.icon,
        description: category.description,
        displayOrder: category.displayOrder,
        domainCount: category._count.domains,
        domains: category.domains.map((d) => ({
          id: d.id,
          slug: d.slug,
          name: d.name,
          icon: d.icon,
          description: d.description,
          displayOrder: d.displayOrder,
          toolCategoryCount: d._count.toolCategories,
          alternativeCount: d._count.alternatives,
        })),
        createdAt: category.createdAt,
        updatedAt: category.updatedAt,
      },
    });
  } catch (error) {
    console.error("Failed to fetch main category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch main category" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Main Category
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.alternativeMainCategory.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Main category not found" },
        { status: 404 }
      );
    }

    // Check for duplicate slug if updating slug
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await prisma.alternativeMainCategory.findUnique({
        where: { slug: body.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { success: false, error: "A main category with this slug already exists" },
          { status: 409 }
        );
      }
    }

    const allowedFields = ["slug", "name", "icon", "description", "displayOrder"];
    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 }
      );
    }

    const category = await prisma.alternativeMainCategory.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Main category updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Failed to update main category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update main category" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Main Category
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const existing = await prisma.alternativeMainCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { domains: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Main category not found" },
        { status: 404 }
      );
    }

    // Warn if has children
    if (existing._count.domains > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Cannot delete main category with existing domains",
          message: `This category has ${existing._count.domains} domain(s). Delete them first or use force=true.`,
        },
        { status: 400 }
      );
    }

    await prisma.alternativeMainCategory.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Main category deleted successfully",
      data: {
        id: existing.id,
        name: existing.name,
        slug: existing.slug,
      },
    });
  } catch (error) {
    console.error("Failed to delete main category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete main category" },
      { status: 500 }
    );
  }
}
