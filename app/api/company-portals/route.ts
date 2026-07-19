/**
 * Public Company Portals API - List active portals
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";

    const where: Record<string, unknown> = {
      isActive: true,
    };
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { notableProjects: { contains: search, mode: "insensitive" } },
      ];
    }

    const portals = await prisma.companyPortal.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        logo: true,
        portalUrl: true,
        notableProjects: true,
        description: true,
      },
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
