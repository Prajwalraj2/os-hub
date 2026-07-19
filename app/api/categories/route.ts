/**
 * API Route: Get Category Tree
 *
 * GET /api/categories
 *
 * Returns the self-referential "Field" tree used by the Projects explorer,
 * as nested nodes (super-categories first, each with its `children`).
 *
 * Query Parameters:
 * - counts: "true" to attach `projectCount` to every node (subtree totals) —
 *     used for the drill-row pill numbers. Skipped by default (a bit cheaper).
 *
 * Example:
 *   GET /api/categories
 *   GET /api/categories?counts=true
 */

import { NextResponse } from "next/server";
import { getCategoryTree } from "@/lib/services/category";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const withCounts = searchParams.get("counts") === "true";

    const tree = await getCategoryTree(withCounts);

    return NextResponse.json({
      success: true,
      data: tree,
    });
  } catch (error) {
    console.error("Failed to fetch categories:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch categories",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
