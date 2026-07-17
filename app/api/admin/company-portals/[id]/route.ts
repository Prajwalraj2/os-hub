/**
 * Admin Company Portals API - Single Item Operations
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

    const portal = await prisma.companyPortal.findUnique({
      where: { id },
    });

    if (!portal) {
      return NextResponse.json(
        { success: false, error: "Company portal not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: portal,
    });
  } catch (error) {
    console.error("Error fetching company portal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch company portal" },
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

    const existing = await prisma.companyPortal.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Company portal not found" },
        { status: 404 }
      );
    }

    if (body.slug && body.slug !== existing.slug) {
      const slugConflict = await prisma.companyPortal.findUnique({
        where: { slug: body.slug },
      });
      if (slugConflict) {
        return NextResponse.json(
          { success: false, error: "A portal with this slug already exists" },
          { status: 400 }
        );
      }
    }

    const updateData: Record<string, unknown> = {};
    const fields = ["slug", "name", "logo", "portalUrl", "notableProjects", "description"];
    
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

    const portal = await prisma.companyPortal.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: portal,
      message: "Company portal updated successfully",
    });
  } catch (error) {
    console.error("Error updating company portal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update company portal" },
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

    const existing = await prisma.companyPortal.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Company portal not found" },
        { status: 404 }
      );
    }

    await prisma.companyPortal.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Company portal deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting company portal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete company portal" },
      { status: 500 }
    );
  }
}
