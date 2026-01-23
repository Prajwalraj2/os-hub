/**
 * Admin API: Programs List & Create
 * 
 * GET  /api/admin/programs - List all programs
 * POST /api/admin/programs - Create a new program
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin-specific program management endpoints.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * Programs are things like GSoC, Hacktoberfest, Outreachy, etc.
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List All Programs
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { searchParams } = new URL(request.url);
    
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const isActive = searchParams.get("isActive");
    const isFeatured = searchParams.get("isFeatured");
    
    // Build where clause
    const where: Record<string, unknown> = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { shortName: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }
    
    if (category) {
      where.category = category;
    }
    
    if (isActive === "true") {
      where.isActive = true;
    } else if (isActive === "false") {
      where.isActive = false;
    }
    
    if (isFeatured === "true") {
      where.isFeatured = true;
    } else if (isFeatured === "false") {
      where.isFeatured = false;
    }
    
    const programs = await prisma.program.findMany({
      where,
      orderBy: [
        { isFeatured: "desc" },
        { name: "asc" },
      ],
      include: {
        _count: {
          select: { programProjects: true },
        },
      },
    });
    
    return NextResponse.json({
      success: true,
      data: programs.map((p) => ({
        ...p,
        projectCount: p._count.programProjects,
        _count: undefined,
      })),
      total: programs.length,
    });
    
  } catch (error) {
    console.error("Failed to fetch programs:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch programs" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create New Program
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const body = await request.json();
    
    const {
      name,
      slug,
      shortName,
      tagline,
      description,
      category,
      programType,
      website,
      logo,
      primaryColor,
      isActive,
      isFeatured,
      programStartDate,
      programEndDate,
      applicationOpenDate,
      applicationCloseDate,
      isPaid,
      stipendMin,
      stipendMax,
      stipendCurrency,
      durationWeeks,
      eligibilityCriteria,
      benefits,
      tags,
    } = body;
    
    // Validate required fields
    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "name and slug are required" },
        { status: 400 }
      );
    }
    
    // Check for duplicate slug
    const existing = await prisma.program.findUnique({
      where: { slug },
    });
    
    if (existing) {
      return NextResponse.json(
        { success: false, error: "A program with this slug already exists" },
        { status: 409 }
      );
    }
    
    // Create program
    const program = await prisma.program.create({
      data: {
        name,
        slug,
        shortName: shortName || null,
        tagline: tagline || null,
        description: description || null,
        category: category || "community",
        programType: programType || "mentorship",
        website: website || null,
        logo: logo || null,
        primaryColor: primaryColor || "#6366f1",
        isActive: isActive ?? true,
        isFeatured: isFeatured ?? false,
        programStartDate: programStartDate ? new Date(programStartDate) : null,
        programEndDate: programEndDate ? new Date(programEndDate) : null,
        applicationOpenDate: applicationOpenDate ? new Date(applicationOpenDate) : null,
        applicationCloseDate: applicationCloseDate ? new Date(applicationCloseDate) : null,
        isPaid: isPaid ?? false,
        stipendMin: stipendMin || null,
        stipendMax: stipendMax || null,
        stipendCurrency: stipendCurrency || null,
        durationWeeks: durationWeeks || null,
        eligibilityCriteria: eligibilityCriteria || [],
        benefits: benefits || [],
        tags: tags || [],
      },
    });
    
    return NextResponse.json({
      success: true,
      message: "Program created successfully",
      program,
    }, { status: 201 });
    
  } catch (error) {
    console.error("Failed to create program:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to create program",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


