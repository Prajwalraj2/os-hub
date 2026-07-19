/**
 * Admin API: Single Category Operations
 *
 * PATCH  /api/admin/categories/[id] - rename / edit / move / reorder
 * DELETE /api/admin/categories/[id] - delete (blocked if it has children)
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * Moving a node (changing parentId) rewrites `ancestorIds` for the node and all
 * of its descendants via the category service.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { moveCategory } from "@/lib/services/category";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - update a category
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    // A move (parentId change) must go through the service so ancestorIds stay
    // correct across the whole subtree. It also guards against cycles.
    if (body.parentId !== undefined && body.parentId !== existing.parentId) {
      try {
        await moveCategory(id, body.parentId ?? null);
      } catch (err) {
        return NextResponse.json(
          { success: false, error: err instanceof Error ? err.message : "Move failed" },
          { status: 400 }
        );
      }
    }

    // Plain scalar updates (name, icon, description, displayOrder).
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.icon !== undefined) data.icon = body.icon || null;
    if (body.description !== undefined) data.description = body.description || null;
    if (body.displayOrder !== undefined) data.displayOrder = Number(body.displayOrder);

    if (Object.keys(data).length > 0) {
      await prisma.category.update({ where: { id }, data });
    }

    const category = await prisma.category.findUnique({ where: { id } });
    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error("Failed to update category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update category" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - remove a category
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await context.params;

    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { children: true, projects: true } } },
    });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Category not found" },
        { status: 404 }
      );
    }

    // Blocked while it has children — the admin must move/delete those first.
    // (The DB also enforces this via onDelete: Restrict on the self-relation.)
    if (existing._count.children > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Move or delete this category's ${existing._count.children} sub-categor${existing._count.children === 1 ? "y" : "ies"} first.`,
        },
        { status: 400 }
      );
    }

    // Any projects tagged here are untagged automatically (Project.categoryId
    // has onDelete: SetNull) — we report how many so it isn't a surprise.
    const untagged = existing._count.projects;
    await prisma.category.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Category deleted",
      untaggedProjects: untagged,
    });
  } catch (error) {
    console.error("Failed to delete category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
