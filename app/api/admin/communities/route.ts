/**
 * Admin Communities API - List & Create
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";

export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const platform = searchParams.get("platform") || "";
    const isActive = searchParams.get("isActive");

    const where: Record<string, unknown> = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    
    if (platform) {
      where.platform = platform;
    }
    
    if (isActive !== null && isActive !== undefined && isActive !== "") {
      where.isActive = isActive === "true";
    }

    const communities = await prisma.community.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      success: true,
      data: communities,
    });
  } catch (error) {
    console.error("Error fetching communities:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch communities" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();

    if (!body.name || !body.slug || !body.url) {
      return NextResponse.json(
        { success: false, error: "Name, slug, and URL are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.community.findUnique({
      where: { slug: body.slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A community with this slug already exists" },
        { status: 400 }
      );
    }

    const community = await prisma.community.create({
      data: {
        slug: body.slug,
        name: body.name,
        logo: body.logo || null,
        url: body.url,
        description: body.description || null,
        platform: body.platform || null,
        displayOrder: body.displayOrder ?? 100,
        isActive: body.isActive ?? true,
      },
    });

    return NextResponse.json({
      success: true,
      data: community,
      message: "Community created successfully",
    });
  } catch (error) {
    console.error("Error creating community:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create community" },
      { status: 500 }
    );
  }
}
