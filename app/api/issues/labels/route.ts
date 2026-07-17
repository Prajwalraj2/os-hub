/**
 * Issues Labels API
 * 
 * GET /api/issues/labels - Get all unique labels from issues
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns distinct labels used in issues for filter dropdowns.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Get all issues with their labels
    const issues = await prisma.issue.findMany({
      where: { state: "open" },
      select: { labels: true },
    });

    // Extract unique labels
    const labelsSet = new Set<string>();
    issues.forEach((issue) => {
      issue.labels.forEach((label) => labelsSet.add(label));
    });

    // Convert to array and sort
    const labels = Array.from(labelsSet).sort();

    // Count occurrences for each label
    const labelCounts: Record<string, number> = {};
    issues.forEach((issue) => {
      issue.labels.forEach((label) => {
        labelCounts[label] = (labelCounts[label] || 0) + 1;
      });
    });

    // Format response with counts
    const labelsWithCounts = labels.map((label) => ({
      label,
      count: labelCounts[label] || 0,
    }));

    // Sort by count (most common first)
    labelsWithCounts.sort((a, b) => b.count - a.count);

    return NextResponse.json({
      success: true,
      data: labelsWithCounts,
      totalLabels: labels.length,
    });
  } catch (error) {
    console.error("Failed to fetch labels:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch labels",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


