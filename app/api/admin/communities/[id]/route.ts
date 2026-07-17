/**
 * Admin Communities API - Single Item Operations
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await params;

    const community = await prisma.community.findUnique({
      where: { id },
    });

    if (!community) {
      return NextResponse.json(
        { success: false, error: "Community not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: community,
    });
  } catch (error) {
    console.error("Error fetching community:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch community" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.community.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Community not found" },
        { status: 404 }
      );
    }

    if (body.slug && body.slug !== existing.slug) {
      const slugConflict = await prisma.community.findUnique({
        where: { slug: body.slug },
      });
      if (slugConflict) {
        return NextResponse.json(
          { success: false, error: "A community with this slug already exists" },
          { status: 400 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    const fields = ["slug", "name", "logo", "url", "description", "platform"];
    
    for (const field of fields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field] || null;
      }
    }

    if (body.displayOrder !== undefined) {
      updateData.displayOrder = body.displayOrder;
    }
    if (body.isActive !== undefined) {
      updateData.isActive = body.isActive;
    }

    const community = await prisma.community.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: community,
      message: "Community updated successfully",
    });
  } catch (error) {
    console.error("Error updating community:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update community" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await params;

    const existing = await prisma.community.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Community not found" },
        { status: 404 }
      );
    }

    await prisma.community.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Community deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting community:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete community" },
      { status: 500 }
    );
  }
}
