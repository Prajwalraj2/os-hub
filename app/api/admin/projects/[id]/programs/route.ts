/**
 * Admin API: Project-Program Linking
 * 
 * GET    /api/admin/projects/[id]/programs - Get linked programs
 * POST   /api/admin/projects/[id]/programs - Link project to program
 * DELETE /api/admin/projects/[id]/programs - Unlink from program
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manage the relationship between projects and programs (GSoC, etc.).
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
// GET - Get Linked Programs
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id: projectId } = await context.params;
    
    // Check project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, fullName: true },
    });
    
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Get linked programs
    const links = await prisma.programProject.findMany({
      where: { projectId },
      include: {
        program: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            primaryColor: true,
          },
        },
      },
      orderBy: { year: "desc" },
    });
    
    // Get all available programs for linking
    const allPrograms = await prisma.program.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        shortName: true,
      },
      orderBy: { name: "asc" },
    });
    
    return NextResponse.json({
      success: true,
      project: {
        id: project.id,
        fullName: project.fullName,
      },
      linkedPrograms: links.map((l) => ({
        linkId: l.id,
        year: l.year,
        projectUrl: l.projectUrl,
        isVerified: l.isVerified,
        notes: l.notes,
        ...l.program,
      })),
      availablePrograms: allPrograms,
    });
    
  } catch (error) {
    console.error("Failed to fetch project programs:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch programs" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Link Project to Program
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id: projectId } = await context.params;
    const body = await request.json();
    
    const { programId, year, projectUrl } = body;
    
    // Validate required fields
    if (!programId) {
      return NextResponse.json(
        { success: false, error: "programId is required" },
        { status: 400 }
      );
    }
    
    // Check project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Check program exists
    const program = await prisma.program.findUnique({
      where: { id: programId },
    });
    
    if (!program) {
      return NextResponse.json(
        { success: false, error: "Program not found" },
        { status: 404 }
      );
    }
    
    // Check if link already exists
    const existingLink = await prisma.programProject.findFirst({
      where: {
        projectId,
        programId,
        year: year || null,
      },
    });
    
    if (existingLink) {
      return NextResponse.json(
        { success: false, error: "Project is already linked to this program for this year" },
        { status: 409 }
      );
    }
    
    // Create the link
    const link = await prisma.programProject.create({
      data: {
        projectId,
        programId,
        year: year || null,
        projectUrl: projectUrl || null,
      },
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
    });
    
    return NextResponse.json({
      success: true,
      message: "Project linked to program successfully",
      link: {
        id: link.id,
        year: link.year,
        projectUrl: link.projectUrl,
        program: link.program,
      },
    }, { status: 201 });
    
  } catch (error) {
    console.error("Failed to link project to program:", error);
    return NextResponse.json(
      { success: false, error: "Failed to link project" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Unlink Project from Program
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id: projectId } = await context.params;
    const { searchParams } = new URL(request.url);
    
    const linkId = searchParams.get("linkId");
    const programId = searchParams.get("programId");
    
    if (!linkId && !programId) {
      return NextResponse.json(
        { success: false, error: "Either linkId or programId is required" },
        { status: 400 }
      );
    }
    
    // Check project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });
    
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Delete by linkId or by projectId+programId
    if (linkId) {
      // Verify link belongs to this project
      const link = await prisma.programProject.findUnique({
        where: { id: linkId },
      });
      
      if (!link || link.projectId !== projectId) {
        return NextResponse.json(
          { success: false, error: "Link not found" },
          { status: 404 }
        );
      }
      
      await prisma.programProject.delete({
        where: { id: linkId },
      });
    } else {
      // Delete all links between this project and program
      const result = await prisma.programProject.deleteMany({
        where: {
          projectId,
          programId: programId!,
        },
      });
      
      if (result.count === 0) {
        return NextResponse.json(
          { success: false, error: "No links found to delete" },
          { status: 404 }
        );
      }
    }
    
    return NextResponse.json({
      success: true,
      message: "Project unlinked from program successfully",
    });
    
  } catch (error) {
    console.error("Failed to unlink project:", error);
    return NextResponse.json(
      { success: false, error: "Failed to unlink project" },
      { status: 500 }
    );
  }
}


