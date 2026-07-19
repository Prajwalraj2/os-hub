/**
 * Admin API: Single Project Operations
 * 
 * GET    /api/admin/projects/[id] - Get project details
 * PATCH  /api/admin/projects/[id] - Update project
 * DELETE /api/admin/projects/[id] - Delete project
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual projects.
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
// GET - Get Project Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        programProjects: {
          include: {
            program: {
              select: {
                id: true,
                slug: true,
                name: true,
                shortName: true,
              },
            },
          },
        },
        _count: {
          select: { bookmarks: true },
        },
      },
    });
    
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      project: {
        ...project,
        bookmarksCount: project._count.bookmarks,
        _count: undefined,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch project:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Project
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    const body = await request.json();
    
    // Check project exists
    const existing = await prisma.project.findUnique({
      where: { id },
    });
    
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Fields that can be updated by admin
    // (categoryId accepts a Category id to tag the project, or null to untag)
    const allowedFields = [
      "description",
      "homepageUrl",
      "isArchived",
      "hasGoodFirstIssues",
      "goodFirstIssueCount",
      "healthScore",
      "healthGrade",
      "syncTier",
      "topics",
      "categoryId",
    ];
    
    // Build update data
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
    
    const project = await prisma.project.update({
      where: { id },
      data: updateData,
    });
    
    return NextResponse.json({
      success: true,
      message: "Project updated successfully",
      project,
    });
    
  } catch (error) {
    console.error("Failed to update project:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update project" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Project
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    
    // Check project exists
    const existing = await prisma.project.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            bookmarks: true,
            programProjects: true,
          },
        },
      },
    });
    
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Delete related records first (cascading)
    await prisma.$transaction([
      // Delete all bookmarks for this project
      prisma.bookmark.deleteMany({ where: { projectId: id } }),
      // Delete all program-project links
      prisma.programProject.deleteMany({ where: { projectId: id } }),
      // Delete the project itself
      prisma.project.delete({ where: { id } }),
    ]);
    
    return NextResponse.json({
      success: true,
      message: "Project deleted successfully",
      deletedProject: {
        id: existing.id,
        fullName: existing.fullName,
        bookmarksDeleted: existing._count.bookmarks,
        programLinksDeleted: existing._count.programProjects,
      },
    });
    
  } catch (error) {
    console.error("Failed to delete project:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete project" },
      { status: 500 }
    );
  }
}


