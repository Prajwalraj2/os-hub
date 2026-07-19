/**
 * Admin API: Categories (Field tree)
 *
 * GET  /api/admin/categories - list the whole tree (nested, with project counts)
 * POST /api/admin/categories - create a category
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin-only management of the self-referential Field/Category tree.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import { createCategory, getCategoryTree } from "@/lib/services/category";

// ═══════════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════════

/** Turn a display name into a URL-safe slug. */
function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Ensure the slug is unique by appending -2, -3, ... if needed. */
async function uniqueSlug(base: string): Promise<string> {
  const root = base || "category";
  let candidate = root;
  let n = 2;
  // Category slugs are globally unique in the schema.
  while (await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    candidate = `${root}-${n++}`;
  }
  return candidate;
}

// ═══════════════════════════════════════════════════════════════════════════
// GET - the whole tree
// ═══════════════════════════════════════════════════════════════════════════

export async function GET() {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const tree = await getCategoryTree(true); // with subtree project counts
    return NextResponse.json({ success: true, data: tree });
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - create a category
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    const name = (body.name ?? "").toString().trim();

    if (!name) {
      return NextResponse.json(
        { success: false, error: "Name is required" },
        { status: 400 }
      );
    }

    const parentId: string | null = body.parentId ?? null;

    // Validate parent exists (if provided).
    if (parentId) {
      const parent = await prisma.category.findUnique({
        where: { id: parentId },
        select: { id: true },
      });
      if (!parent) {
        return NextResponse.json(
          { success: false, error: "Parent category not found" },
          { status: 400 }
        );
      }
    }

    // New node sorts after its current siblings.
    const lastSibling = await prisma.category.findFirst({
      where: { parentId },
      orderBy: { displayOrder: "desc" },
      select: { displayOrder: true },
    });
    const displayOrder = (lastSibling?.displayOrder ?? 0) + 10;

    const slug = await uniqueSlug(body.slug ? slugify(body.slug) : slugify(name));

    const category = await createCategory({
      slug,
      name,
      icon: body.icon ?? null,
      description: body.description ?? null,
      parentId,
      displayOrder,
    });

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (error) {
    console.error("Failed to create category:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create category" },
      { status: 500 }
    );
  }
}
