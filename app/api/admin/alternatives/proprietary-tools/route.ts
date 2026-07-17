/**
 * Admin API: Proprietary Tools - List & Create
 * 
 * GET  /api/admin/alternatives/proprietary-tools - List all proprietary tools
 * POST /api/admin/alternatives/proprietary-tools - Create a new proprietary tool
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Proprietary tools are the tools being replaced (Postman, Figma, Slack, etc.)
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List All Proprietary Tools
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
      ];
    }

    const tools = await prisma.proprietaryTool.findMany({
      where,
      orderBy: [{ name: "asc" }],
      include: {
        _count: {
          select: { alternatives: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: tools.map((t) => ({
        id: t.id,
        slug: t.slug,
        name: t.name,
        company: t.company,
        logo: t.logo,
        website: t.website,
        description: t.description,
        alternativeCount: t._count.alternatives,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
      })),
      total: tools.length,
    });
  } catch (error) {
    console.error("Failed to fetch proprietary tools:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch proprietary tools" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create New Proprietary Tool
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    const { slug, name, company, logo, website, description } = body;

    if (!name || !slug) {
      return NextResponse.json(
        { success: false, error: "name and slug are required" },
        { status: 400 }
      );
    }

    // Check for duplicate slug
    const existing = await prisma.proprietaryTool.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A proprietary tool with this slug already exists" },
        { status: 409 }
      );
    }

    const tool = await prisma.proprietaryTool.create({
      data: {
        slug,
        name,
        company: company || null,
        logo: logo || null,
        website: website || null,
        description: description || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Proprietary tool created successfully",
        data: tool,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create proprietary tool:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create proprietary tool",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
