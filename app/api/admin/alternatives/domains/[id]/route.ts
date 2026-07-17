/**
 * Admin API: Single Domain Operations
 * 
 * GET    /api/admin/alternatives/domains/[id] - Get domain details
 * PATCH  /api/admin/alternatives/domains/[id] - Update domain
 * DELETE /api/admin/alternatives/domains/[id] - Delete domain
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual domains.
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
// GET - Get Domain Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const domain = await prisma.alternativeDomain.findUnique({
      where: { id },
      include: {
        mainCategory: {
          select: { id: true, slug: true, name: true },
        },
        toolCategories: {
          orderBy: { displayOrder: "asc" },
          include: {
            _count: {
              select: { alternatives: true },
            },
          },
        },
        _count: {
          select: { toolCategories: true, alternatives: true },
        },
      },
    });

    if (!domain) {
      return NextResponse.json(
        { success: false, error: "Domain not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: domain.id,
        slug: domain.slug,
        name: domain.name,
        icon: domain.icon,
        description: domain.description,
        displayOrder: domain.displayOrder,
        mainCategoryId: domain.mainCategoryId,
        mainCategory: domain.mainCategory,
        toolCategoryCount: domain._count.toolCategories,
        alternativeCount: domain._count.alternatives,
        toolCategories: domain.toolCategories.map((tc) => ({
          id: tc.id,
          slug: tc.slug,
          name: tc.name,
          icon: tc.icon,
          description: tc.description,
          displayOrder: tc.displayOrder,
          alternativeCount: tc._count.alternatives,
        })),
        createdAt: domain.createdAt,
        updatedAt: domain.updatedAt,
      },
    });
  } catch (error) {
    console.error("Failed to fetch domain:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch domain" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Domain
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.alternativeDomain.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Domain not found" },
        { status: 404 }
      );
    }

    // Check for duplicate slug if updating slug
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await prisma.alternativeDomain.findUnique({
        where: { slug: body.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { success: false, error: "A domain with this slug already exists" },
          { status: 409 }
        );
      }
    }

    // Check main category exists if updating
    if (body.mainCategoryId && body.mainCategoryId !== existing.mainCategoryId) {
      const mainCategory = await prisma.alternativeMainCategory.findUnique({
        where: { id: body.mainCategoryId },
      });

      if (!mainCategory) {
        return NextResponse.json(
          { success: false, error: "Main category not found" },
          { status: 404 }
        );
      }
    }

    const allowedFields = ["slug", "name", "mainCategoryId", "icon", "description", "displayOrder"];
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

    const domain = await prisma.alternativeDomain.update({
      where: { id },
      data: updateData,
      include: {
        mainCategory: {
          select: { id: true, slug: true, name: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Domain updated successfully",
      data: domain,
    });
  } catch (error) {
    console.error("Failed to update domain:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update domain" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Domain
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const existing = await prisma.alternativeDomain.findUnique({
      where: { id },
      include: {
        _count: {
          select: { toolCategories: true, alternatives: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Domain not found" },
        { status: 404 }
      );
    }

    // Warn if has children
    if (existing._count.toolCategories > 0 || existing._count.alternatives > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Cannot delete domain with existing tool categories or alternatives",
          message: `This domain has ${existing._count.toolCategories} tool category(ies) and ${existing._count.alternatives} alternative(s). Delete them first.`,
        },
        { status: 400 }
      );
    }

    await prisma.alternativeDomain.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Domain deleted successfully",
      data: {
        id: existing.id,
        name: existing.name,
        slug: existing.slug,
      },
    });
  } catch (error) {
    console.error("Failed to delete domain:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete domain" },
      { status: 500 }
    );
  }
}
