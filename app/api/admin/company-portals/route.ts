/**
 * Admin Company Portals API - List & Create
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
    const isActive = searchParams.get("isActive");

    const where: Record<string, unknown> = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { notableProjects: { contains: search, mode: "insensitive" } },
      ];
    }
    
    if (isActive !== null && isActive !== undefined && isActive !== "") {
      where.isActive = isActive === "true";
    }

    const portals = await prisma.companyPortal.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      success: true,
      data: portals,
    });
  } catch (error) {
    console.error("Error fetching company portals:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch company portals" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();

    if (!body.name || !body.slug || !body.portalUrl) {
      return NextResponse.json(
        { success: false, error: "Name, slug, and portal URL are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.companyPortal.findUnique({
      where: { slug: body.slug },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A portal with this slug already exists" },
        { status: 400 }
      );
    }

    const portal = await prisma.companyPortal.create({
      data: {
        slug: body.slug,
        name: body.name,
        logo: body.logo || null,
        portalUrl: body.portalUrl,
        notableProjects: body.notableProjects || null,
        description: body.description || null,
        displayOrder: body.displayOrder ?? 100,
        isActive: body.isActive ?? true,
      },
    });

    return NextResponse.json({
      success: true,
      data: portal,
      message: "Company portal created successfully",
    });
  } catch (error) {
    console.error("Error creating company portal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create company portal" },
      { status: 500 }
    );
  }
}
