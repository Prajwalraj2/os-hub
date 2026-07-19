/**
 * Admin API: Single Proprietary Tool Operations
 * 
 * GET    /api/admin/alternatives/proprietary-tools/[id] - Get tool details
 * PATCH  /api/admin/alternatives/proprietary-tools/[id] - Update tool
 * DELETE /api/admin/alternatives/proprietary-tools/[id] - Delete tool
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual proprietary tools.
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
// GET - Get Proprietary Tool Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const tool = await prisma.proprietaryTool.findUnique({
      where: { id },
      include: {
        alternatives: {
          include: {
            alternative: {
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
            },
          },
        },
        _count: {
          select: { alternatives: true },
        },
      },
    });

    if (!tool) {
      return NextResponse.json(
        { success: false, error: "Proprietary tool not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: tool.id,
        slug: tool.slug,
        name: tool.name,
        company: tool.company,
        logo: tool.logo,
        website: tool.website,
        description: tool.description,
        alternativeCount: tool._count.alternatives,
        alternatives: tool.alternatives.map((ar) => ({
          linkId: ar.id,
          matchScore: ar.matchScore,
          notes: ar.notes,
          ...ar.alternative,
        })),
        createdAt: tool.createdAt,
        updatedAt: tool.updatedAt,
      },
    });
  } catch (error) {
    console.error("Failed to fetch proprietary tool:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch proprietary tool" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Proprietary Tool
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.proprietaryTool.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Proprietary tool not found" },
        { status: 404 }
      );
    }

    // Check for duplicate slug if updating slug
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await prisma.proprietaryTool.findUnique({
        where: { slug: body.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { success: false, error: "A proprietary tool with this slug already exists" },
          { status: 409 }
        );
      }
    }

    const allowedFields = ["slug", "name", "company", "logo", "website", "description"];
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

    const tool = await prisma.proprietaryTool.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Proprietary tool updated successfully",
      data: tool,
    });
  } catch (error) {
    console.error("Failed to update proprietary tool:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update proprietary tool" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Proprietary Tool
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const existing = await prisma.proprietaryTool.findUnique({
      where: { id },
      include: {
        _count: {
          select: { alternatives: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Proprietary tool not found" },
        { status: 404 }
      );
    }

    // Delete related links first, then the tool
    await prisma.$transaction([
      prisma.alternativeReplaces.deleteMany({ where: { proprietaryId: id } }),
      prisma.proprietaryTool.delete({ where: { id } }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Proprietary tool deleted successfully",
      data: {
        id: existing.id,
        name: existing.name,
        slug: existing.slug,
        alternativeLinksDeleted: existing._count.alternatives,
      },
    });
  } catch (error) {
    console.error("Failed to delete proprietary tool:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete proprietary tool" },
      { status: 500 }
    );
  }
}
