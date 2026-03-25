/**
 * Admin API: Alternative Replaces - Link/Unlink Proprietary Tools
 * 
 * GET    /api/admin/alternatives/items/[id]/replaces - List linked proprietary tools
 * POST   /api/admin/alternatives/items/[id]/replaces - Link a proprietary tool
 * DELETE /api/admin/alternatives/items/[id]/replaces - Unlink a proprietary tool
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manages the many-to-many relationship between alternatives and proprietary tools.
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
// GET - List Linked Proprietary Tools
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    // Check alternative exists
    const alternative = await prisma.alternative.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true },
    });

    if (!alternative) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    const links = await prisma.alternativeReplaces.findMany({
      where: { alternativeId: id },
      include: {
        proprietary: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: {
        alternative: {
          id: alternative.id,
          name: alternative.name,
          slug: alternative.slug,
        },
        replaces: links.map((link) => ({
          linkId: link.id,
          matchScore: link.matchScore,
          notes: link.notes,
          createdAt: link.createdAt,
          proprietary: {
            id: link.proprietary.id,
            slug: link.proprietary.slug,
            name: link.proprietary.name,
            company: link.proprietary.company,
            logo: link.proprietary.logo,
            website: link.proprietary.website,
          },
        })),
        total: links.length,
      },
    });
  } catch (error) {
    console.error("Failed to fetch replaces links:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch replaces links" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Link a Proprietary Tool
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const { proprietaryId, matchScore, notes } = body;

    if (!proprietaryId) {
      return NextResponse.json(
        { success: false, error: "proprietaryId is required" },
        { status: 400 }
      );
    }

    // Check alternative exists
    const alternative = await prisma.alternative.findUnique({
      where: { id },
    });

    if (!alternative) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    // Check proprietary tool exists
    const proprietary = await prisma.proprietaryTool.findUnique({
      where: { id: proprietaryId },
    });

    if (!proprietary) {
      return NextResponse.json(
        { success: false, error: "Proprietary tool not found" },
        { status: 404 }
      );
    }

    // Check if link already exists
    const existingLink = await prisma.alternativeReplaces.findUnique({
      where: {
        alternativeId_proprietaryId: {
          alternativeId: id,
          proprietaryId,
        },
      },
    });

    if (existingLink) {
      return NextResponse.json(
        { success: false, error: "This link already exists" },
        { status: 409 }
      );
    }

    const link = await prisma.alternativeReplaces.create({
      data: {
        alternativeId: id,
        proprietaryId,
        matchScore: matchScore || null,
        notes: notes || null,
      },
      include: {
        proprietary: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `${alternative.name} now replaces ${proprietary.name}`,
        data: {
          linkId: link.id,
          matchScore: link.matchScore,
          notes: link.notes,
          createdAt: link.createdAt,
          alternative: {
            id: alternative.id,
            slug: alternative.slug,
            name: alternative.name,
          },
          proprietary: {
            id: link.proprietary.id,
            slug: link.proprietary.slug,
            name: link.proprietary.name,
            logo: link.proprietary.logo,
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create replaces link:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create replaces link",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Unlink a Proprietary Tool
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const proprietaryId = searchParams.get("proprietaryId");

    if (!proprietaryId) {
      return NextResponse.json(
        { success: false, error: "proprietaryId query parameter is required" },
        { status: 400 }
      );
    }

    // Check alternative exists
    const alternative = await prisma.alternative.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!alternative) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    // Check link exists
    const existingLink = await prisma.alternativeReplaces.findUnique({
      where: {
        alternativeId_proprietaryId: {
          alternativeId: id,
          proprietaryId,
        },
      },
      include: {
        proprietary: {
          select: { name: true },
        },
      },
    });

    if (!existingLink) {
      return NextResponse.json(
        { success: false, error: "Link not found" },
        { status: 404 }
      );
    }

    await prisma.alternativeReplaces.delete({
      where: { id: existingLink.id },
    });

    return NextResponse.json({
      success: true,
      message: `Unlinked ${alternative.name} from ${existingLink.proprietary.name}`,
      data: {
        alternativeId: id,
        proprietaryId,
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
