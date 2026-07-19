/**
 * Issues Languages API
 * 
 * GET /api/issues/languages - Get languages with open issues
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns distinct languages from projects that have open good first issues.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Get projects with open issues and their languages
    const projects = await prisma.project.findMany({
      where: {
        hasGoodFirstIssues: true,
        language: { not: null },
        issues: {
          some: { state: "open" },
        },
      },
      select: {
        language: true,
        _count: {
          select: {
            issues: {
              where: { state: "open" },
            },
          },
        },
      },
    });

    // Aggregate by language
    const languageCounts: Record<string, number> = {};
    projects.forEach((project) => {
      if (project.language) {
        languageCounts[project.language] =
          (languageCounts[project.language] || 0) + project._count.issues;
      }
    });

    // Convert to array and sort by count
    const languages = Object.entries(languageCounts)
      .map(([language, count]) => ({ language, count }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      success: true,
      data: languages,
      totalLanguages: languages.length,
    });
  } catch (error) {
    console.error("Failed to fetch languages:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch languages",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


