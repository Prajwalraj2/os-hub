/**
 * Admin API: Single Replaces Link Operations
 * 
 * PATCH  /api/admin/alternatives/items/[id]/replaces/[linkId] - Update link (matchScore, notes)
 * DELETE /api/admin/alternatives/items/[id]/replaces/[linkId] - Delete link by ID
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Operations on individual alternative-proprietary links.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string; linkId: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Link (matchScore, notes)
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id, linkId } = await context.params;
    const body = await request.json();

    // Check link exists and belongs to this alternative
    const existingLink = await prisma.alternativeReplaces.findUnique({
      where: { id: linkId },
      include: {
        alternative: { select: { id: true, name: true } },
        proprietary: { select: { id: true, name: true } },
      },
    });

    if (!existingLink) {
      return NextResponse.json(
        { success: false, error: "Link not found" },
        { status: 404 }
      );
    }

    if (existingLink.alternativeId !== id) {
      return NextResponse.json(
        { success: false, error: "Link does not belong to this alternative" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};

    if (body.matchScore !== undefined) {
      updateData.matchScore = body.matchScore;
    }

    if (body.notes !== undefined) {
      updateData.notes = body.notes;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update (matchScore, notes)" },
        { status: 400 }
      );
    }

    const link = await prisma.alternativeReplaces.update({
      where: { id: linkId },
      data: updateData,
      include: {
        proprietary: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Link updated successfully",
      data: {
        linkId: link.id,
        matchScore: link.matchScore,
        notes: link.notes,
        createdAt: link.createdAt,
        proprietary: {
          id: link.proprietary.id,
          slug: link.proprietary.slug,
          name: link.proprietary.name,
          logo: link.proprietary.logo,
        },
      },
    });
  } catch (error) {
    console.error("Failed to update replaces link:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update replaces link" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Link by ID
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id, linkId } = await context.params;

    // Check link exists and belongs to this alternative
    const existingLink = await prisma.alternativeReplaces.findUnique({
      where: { id: linkId },
      include: {
        alternative: { select: { id: true, name: true } },
        proprietary: { select: { id: true, name: true } },
      },
    });

    if (!existingLink) {
      return NextResponse.json(
        { success: false, error: "Link not found" },
        { status: 404 }
      );
    }

    if (existingLink.alternativeId !== id) {
      return NextResponse.json(
        { success: false, error: "Link does not belong to this alternative" },
        { status: 400 }
      );
    }

    await prisma.alternativeReplaces.delete({
      where: { id: linkId },
    });

    return NextResponse.json({
      success: true,
      message: `Unlinked ${existingLink.alternative.name} from ${existingLink.proprietary.name}`,
      data: {
        linkId,
        alternativeId: existingLink.alternativeId,
        proprietaryId: existingLink.proprietaryId,
      },
    });
  } catch (error) {
    console.error("Failed to delete replaces link:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete replaces link" },
      { status: 500 }
    );
  }
}
