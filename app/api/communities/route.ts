/**
 * Public Communities API - List active communities
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const platform = searchParams.get("platform") || "";

    const where: Record<string, unknown> = {
      isActive: true,
    };
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    
    if (platform) {
      where.platform = platform;
    }

    const communities = await prisma.community.findMany({
      where,
      orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        logo: true,
        url: true,
        description: true,
        platform: true,
      },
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
