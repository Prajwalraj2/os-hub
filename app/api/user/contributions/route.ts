/**
 * User Contributions API
 * 
 * GET  /api/user/contributions - Get user's contribution history
 * POST /api/user/contributions/sync - Sync contributions from GitHub
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns the user's GitHub contributions for timeline/calendar view.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * GET Query Parameters:
 * - type: "pr_created" | "pr_merged" | "issue_opened" | "review" | "all" (default: "all")
 * - external: "true" to only show external contributions
 * - repo: Filter by repo full name (e.g., "vercel/next.js")
 * - startDate: Filter contributions after this date (ISO string)
 * - endDate: Filter contributions before this date (ISO string)
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 100)
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List User's Contributions
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const type = searchParams.get("type") || "all";
    const externalOnly = searchParams.get("external") === "true";
    const repo = searchParams.get("repo");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    // Build WHERE clause
    const where: Prisma.ContributionWhereInput = { userId };

    // Filter by type
    if (type !== "all") {
      where.type = type;
    }

    // Filter by external contributions only
    if (externalOnly) {
      where.isExternal = true;
    }

    // Filter by repo
    if (repo) {
      where.repoFullName = repo;
    }

    // Filter by date range
    if (startDate || endDate) {
      where.githubCreatedAt = {};
      if (startDate) {
        where.githubCreatedAt.gte = new Date(startDate);
      }
      if (endDate) {
        where.githubCreatedAt.lte = new Date(endDate);
      }
    }

    const skip = (page - 1) * limit;

    // Fetch contributions
    const [contributions, totalCount] = await Promise.all([
      prisma.contribution.findMany({
        where,
        orderBy: { githubCreatedAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          type: true,
          title: true,
          url: true,
          number: true,
          repoFullName: true,
          repoOwner: true,
          repoName: true,
          repoAvatarUrl: true,
          state: true,
          isExternal: true,
          githubCreatedAt: true,
        },
      }),
      prisma.contribution.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    // Get contribution stats
    const stats = await prisma.contribution.groupBy({
      by: ["type"],
      where: { userId },
      _count: { type: true },
    });

    const statsByType = stats.reduce(
      (acc, stat) => {
        acc[stat.type] = stat._count.type;
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({
      success: true,
      data: contributions,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      stats: {
        total: totalCount,
        byType: statsByType,
      },
    });
  } catch (error) {
    console.error("Failed to fetch contributions:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch contributions",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Sync Contributions from GitHub (Manual trigger)
// ═══════════════════════════════════════════════════════════════════════════

export async function POST() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Get user's GitHub info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { githubUsername: true },
    });

    if (!user?.githubUsername) {
      return NextResponse.json(
        { success: false, error: "No GitHub username linked" },
        { status: 400 }
      );
    }

    // Get user's access token
    const account = await prisma.account.findFirst({
      where: { userId, provider: "github" },
      select: { access_token: true },
    });

    if (!account?.access_token) {
      return NextResponse.json(
        { success: false, error: "No GitHub access token" },
        { status: 400 }
      );
    }

    const headers = {
      Authorization: `Bearer ${account.access_token}`,
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "OpenSource-Hub",
    };

    // Fetch user's recent PRs from GitHub
    const prsResponse = await fetch(
      `https://api.github.com/search/issues?q=author:${user.githubUsername}+type:pr&sort=created&order=desc&per_page=50`,
      { headers }
    );

    if (!prsResponse.ok) {
      throw new Error(`GitHub API error: ${prsResponse.status}`);
    }

    const prsData = await prsResponse.json();
    const prs = prsData.items || [];

    // Process and store contributions
    let synced = 0;

    for (const pr of prs) {
      // Parse repo info from URL
      const repoMatch = pr.repository_url.match(/repos\/(.+)\/(.+)/);
      if (!repoMatch) continue;

      const repoOwner = repoMatch[1];
      const repoName = repoMatch[2];
      const repoFullName = `${repoOwner}/${repoName}`;

      // Check if this is an external contribution
      const isExternal = repoOwner.toLowerCase() !== user.githubUsername.toLowerCase();

      // Determine type based on state
      const type = pr.pull_request?.merged_at ? "pr_merged" : "pr_created";

      // Upsert contribution
      await prisma.contribution.upsert({
        where: { githubId: BigInt(pr.id) },
        update: {
          title: pr.title,
          state: pr.state,
          type: pr.pull_request?.merged_at ? "pr_merged" : type,
        },
        create: {
          userId,
          type,
          title: pr.title,
          body: pr.body,
          url: pr.html_url,
          githubId: BigInt(pr.id),
          number: pr.number,
          repoFullName,
          repoOwner,
          repoName,
          repoAvatarUrl: pr.user?.avatar_url,
          state: pr.state,
          isExternal,
          githubCreatedAt: new Date(pr.created_at),
        },
      });

      synced++;
    }

    return NextResponse.json({
      success: true,
      message: `Synced ${synced} contributions`,
      synced,
    });
  } catch (error) {
    console.error("Failed to sync contributions:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to sync contributions",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


