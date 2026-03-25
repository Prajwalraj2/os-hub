/**
 * Admin API: Single Alternative Operations
 * 
 * GET    /api/admin/alternatives/items/[id] - Get alternative details
 * PATCH  /api/admin/alternatives/items/[id] - Update alternative
 * DELETE /api/admin/alternatives/items/[id] - Delete alternative
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual alternatives.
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
// GET - Get Alternative Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const alternative = await prisma.alternative.findUnique({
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
        toolCategory: {
          select: { id: true, slug: true, name: true },
        },
        replaces: {
          include: {
            proprietary: true,
          },
        },
        project: {
          select: {
            id: true,
            fullName: true,
            stars: true,
            forks: true,
            healthGrade: true,
            goodFirstIssueCount: true,
          },
        },
      },
    });

    if (!alternative) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...alternative,
        replaces: alternative.replaces.map((r) => ({
          id: r.proprietary.id,
          slug: r.proprietary.slug,
          name: r.proprietary.name,
          company: r.proprietary.company,
          logo: r.proprietary.logo,
          website: r.proprietary.website,
          matchScore: r.matchScore,
          notes: r.notes,
        })),
      },
    });
  } catch (error) {
    console.error("Failed to fetch alternative:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch alternative" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Alternative
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.alternative.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    // Check for duplicate slug if updating slug
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await prisma.alternative.findUnique({
        where: { slug: body.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { success: false, error: "An alternative with this slug already exists" },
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

    // Check tool category exists if updating
    if (body.toolCategoryId && body.toolCategoryId !== existing.toolCategoryId) {
      const toolCategory = await prisma.alternativeToolCategory.findUnique({
        where: { id: body.toolCategoryId },
      });

      if (!toolCategory) {
        return NextResponse.json(
          { success: false, error: "Tool category not found" },
          { status: 404 }
        );
      }
    }

    // Check project exists if updating
    if (body.projectId && body.projectId !== existing.projectId) {
      const project = await prisma.project.findUnique({
        where: { id: body.projectId },
      });

      if (!project) {
        return NextResponse.json(
          { success: false, error: "Project not found" },
          { status: 404 }
        );
      }
    }

    const allowedFields = [
      "slug",
      "name",
      "domainId",
      "tagline",
      "description",
      "logo",
      "screenshots",
      "website",
      "githubUrl",
      "docsUrl",
      "demoUrl",
      "projectId",
      "toolCategoryId",
      "license",
      "languages",
      "platforms",
      "deploymentOptions",
      "pricingModel",
      "setupDifficulty",
      "maturityLevel",
      "stars",
      "forks",
      "lastUpdated",
      "isFeatured",
      "isVerified",
      "displayOrder",
    ];

    const updateData: Record<string, unknown> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (field === "lastUpdated") {
          updateData[field] = body[field] ? new Date(body[field]) : null;
        } else {
          updateData[field] = body[field];
        }
      }
    }

    // Handle replacesIds separately - replace all links
    const { replacesIds } = body;

    const alternative = await prisma.$transaction(async (tx) => {
      // Update the alternative
      const updated = await tx.alternative.update({
        where: { id },
        data: updateData,
      });

      // If replacesIds provided, replace all links
      if (replacesIds !== undefined) {
        // Delete existing links
        await tx.alternativeReplaces.deleteMany({
          where: { alternativeId: id },
        });

        // Create new links
        if (replacesIds && replacesIds.length > 0) {
          await tx.alternativeReplaces.createMany({
            data: replacesIds.map((proprietaryId: string) => ({
              alternativeId: id,
              proprietaryId,
            })),
          });
        }
      }

      return updated;
    });

    // Fetch the full alternative with relations
    const fullAlternative = await prisma.alternative.findUnique({
      where: { id: alternative.id },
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
        toolCategory: {
          select: { id: true, slug: true, name: true },
        },
        replaces: {
          include: {
            proprietary: {
              select: { id: true, slug: true, name: true, logo: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Alternative updated successfully",
      data: fullAlternative,
    });
  } catch (error) {
    console.error("Failed to update alternative:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update alternative" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Alternative
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const existing = await prisma.alternative.findUnique({
      where: { id },
      include: {
        _count: {
          select: { replaces: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Alternative not found" },
        { status: 404 }
      );
    }

    // Delete related links first, then the alternative
    await prisma.$transaction([
      prisma.alternativeReplaces.deleteMany({ where: { alternativeId: id } }),
      prisma.alternative.delete({ where: { id } }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Alternative deleted successfully",
      data: {
        id: existing.id,
        name: existing.name,
        slug: existing.slug,
        replacesLinksDeleted: existing._count.replaces,
      },
    });
  } catch (error) {
    console.error("Failed to delete alternative:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete alternative" },
      { status: 500 }
    );
  }
}
