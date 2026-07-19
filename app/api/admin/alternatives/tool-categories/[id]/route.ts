/**
 * Admin API: Single Tool Category Operations
 * 
 * GET    /api/admin/alternatives/tool-categories/[id] - Get tool category details
 * PATCH  /api/admin/alternatives/tool-categories/[id] - Update tool category
 * DELETE /api/admin/alternatives/tool-categories/[id] - Delete tool category
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual tool categories.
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
// GET - Get Tool Category Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const toolCategory = await prisma.alternativeToolCategory.findUnique({
      where: { id },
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

    if (!toolCategory) {
      return NextResponse.json(
        { success: false, error: "Tool category not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: toolCategory.id,
        slug: toolCategory.slug,
        name: toolCategory.name,
        icon: toolCategory.icon,
        description: toolCategory.description,
        displayOrder: toolCategory.displayOrder,
        domainId: toolCategory.domainId,
        domain: toolCategory.domain,
        alternativeCount: toolCategory._count.alternatives,
        createdAt: toolCategory.createdAt,
        updatedAt: toolCategory.updatedAt,
      },
    });
  } catch (error) {
    console.error("Failed to fetch tool category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch tool category" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Tool Category
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.alternativeToolCategory.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Tool category not found" },
        { status: 404 }
      );
    }

    // Check for duplicate slug if updating slug
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await prisma.alternativeToolCategory.findUnique({
        where: { slug: body.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { success: false, error: "A tool category with this slug already exists" },
          { status: 409 }
        );
      }
    }

    // Check domain exists if updating
    if (body.domainId && body.domainId !== existing.domainId) {
      const domain = await prisma.alternativeDomain.findUnique({
        where: { id: body.domainId },
      });

      if (!domain) {
        return NextResponse.json(
          { success: false, error: "Domain not found" },
          { status: 404 }
        );
      }
    }

    const allowedFields = ["slug", "name", "domainId", "icon", "description", "displayOrder"];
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

    const toolCategory = await prisma.alternativeToolCategory.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      success: true,
      message: "Tool category updated successfully",
      data: toolCategory,
    });
  } catch (error) {
    console.error("Failed to update tool category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update tool category" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Tool Category
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const existing = await prisma.alternativeToolCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: { alternatives: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Tool category not found" },
        { status: 404 }
      );
    }

    // Warn if has children
    if (existing._count.alternatives > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Cannot delete tool category with existing alternatives",
          message: `This tool category has ${existing._count.alternatives} alternative(s). Delete or reassign them first.`,
        },
        { status: 400 }
      );
    }

    await prisma.alternativeToolCategory.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Tool category deleted successfully",
      data: {
        id: existing.id,
        name: existing.name,
        slug: existing.slug,
      },
    });
  } catch (error) {
    console.error("Failed to delete tool category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete tool category" },
      { status: 500 }
    );
  }
}
