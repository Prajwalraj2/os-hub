/**
 * Admin API: Single Program Operations
 * 
 * GET    /api/admin/programs/[id] - Get program details
 * PATCH  /api/admin/programs/[id] - Update program
 * DELETE /api/admin/programs/[id] - Delete program
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual programs.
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
// GET - Get Program Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    
    const program = await prisma.program.findUnique({
      where: { id },
      include: {
        _count: {
          select: { programProjects: true },
        },
        programProjects: {
          take: 10,
          orderBy: { createdAt: "desc" },
          include: {
            project: {
              select: {
                id: true,
                fullName: true,
                stars: true,
                language: true,
              },
            },
          },
        },
      },
    });
    
    if (!program) {
      return NextResponse.json(
        { success: false, error: "Program not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      program: {
        ...program,
        projectCount: program._count.programProjects,
        recentProjects: program.programProjects.map((pp) => ({
          linkId: pp.id,
          year: pp.year,
          ...pp.project,
        })),
        programProjects: undefined,
        _count: undefined,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch program:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch program" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Program
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    const body = await request.json();
    
    // Check program exists
    const existing = await prisma.program.findUnique({
      where: { id },
    });
    
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Program not found" },
        { status: 404 }
      );
    }
    
    // Check for duplicate slug if updating slug
    if (body.slug && body.slug !== existing.slug) {
      const slugExists = await prisma.program.findUnique({
        where: { slug: body.slug },
      });
      
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: "A program with this slug already exists" },
          { status: 409 }
        );
      }
    }
    
    // Fields that can be updated
    const allowedFields = [
      "name",
      "slug",
      "shortName",
      "description",
      "longDescription",
      "category",
      "website",
      "logoUrl",
      "primaryColor",
      "isActive",
      "isFeatured",
      "startDate",
      "endDate",
      "applicationDeadline",
      "stipend",
      "duration",
      "eligibility",
      "requirements",
      "benefits",
      "timeline",
    ];
    
    // Build update data
    const updateData: Record<string, unknown> = {};
    
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        // Convert date strings to Date objects
        if (["startDate", "endDate", "applicationDeadline"].includes(field)) {
          updateData[field] = body[field] ? new Date(body[field]) : null;
        } else {
          updateData[field] = body[field];
        }
      }
    }
    
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 }
      );
    }
    
    const program = await prisma.program.update({
      where: { id },
      data: updateData,
    });
    
    return NextResponse.json({
      success: true,
      message: "Program updated successfully",
      program,
    });
    
  } catch (error) {
    console.error("Failed to update program:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update program" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Delete Program
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    
    // Check program exists
    const existing = await prisma.program.findUnique({
      where: { id },
      include: {
        _count: {
          select: { programProjects: true },
        },
      },
    });
    
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Program not found" },
        { status: 404 }
      );
    }
    
    // Delete related records first, then the program
    await prisma.$transaction([
      // Delete all project links
      prisma.programProject.deleteMany({ where: { programId: id } }),
      // Delete the program
      prisma.program.delete({ where: { id } }),
    ]);
    
    return NextResponse.json({
      success: true,
      message: "Program deleted successfully",
      deletedProgram: {
        id: existing.id,
        name: existing.name,
        slug: existing.slug,
        projectLinksDeleted: existing._count.programProjects,
      },
    });
    
  } catch (error) {
    console.error("Failed to delete program:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete program" },
      { status: 500 }
    );
  }
}
