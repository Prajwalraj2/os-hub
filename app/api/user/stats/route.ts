/**
 * API Route: Get User Contribution Stats
 * 
 * GET /api/user/stats
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns detailed contribution statistics for the current user.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Query Parameters:
 * - refresh: "true" to force fresh data from GitHub
 * 
 * Response:
 * - Total PRs created/merged
 * - External contributions (PRs to other repos)
 * - Issues created
 * - Top languages
 * - Top contributed repos
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateUserStats, syncUserGitHubData } from "@/lib/services/user-github";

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
    const forceRefresh = searchParams.get("refresh") === "true";
    
    // If force refresh, calculate fresh stats from GitHub
    if (forceRefresh) {
      console.log("🔄 Force refreshing user stats...");
      
      const stats = await calculateUserStats(userId);
      
      // Update database with fresh stats
      await prisma.user.update({
        where: { id: userId },
        data: {
          totalPRsCreated: stats.totalPRsCreated,
          totalPRsMerged: stats.totalPRsMerged,
          totalExternalPRs: stats.totalExternalPRs,
          totalIssuesCreated: stats.totalIssuesCreated,
          totalCodeReviews: stats.totalCodeReviews,
          topLanguages: stats.topLanguages,
          topContributedRepos: stats.topContributedRepos,
          lastGithubSync: new Date(),
        },
      });
      
      return NextResponse.json({
        success: true,
        source: "github",
        stats: {
          ...stats,
          mergeRate: stats.totalPRsCreated > 0
            ? Math.round((stats.totalPRsMerged / stats.totalPRsCreated) * 100)
            : 0,
        },
      });
    }
    
    // Otherwise, return cached stats from database
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalPRsCreated: true,
        totalPRsMerged: true,
        totalExternalPRs: true,
        totalIssuesCreated: true,
        totalCodeReviews: true,
        topLanguages: true,
        topContributedRepos: true,
        lastGithubSync: true,
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }
    
    // If no cached stats, trigger sync
    if (user.totalPRsCreated === null) {
      await syncUserGitHubData(userId);
      
      // Fetch again after sync
      const updatedUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          totalPRsCreated: true,
          totalPRsMerged: true,
          totalExternalPRs: true,
          totalIssuesCreated: true,
          totalCodeReviews: true,
          topLanguages: true,
          topContributedRepos: true,
          lastGithubSync: true,
        },
      });
      
      return NextResponse.json({
        success: true,
        source: "github",
        stats: {
          ...updatedUser,
          mergeRate: (updatedUser?.totalPRsCreated ?? 0) > 0
            ? Math.round(((updatedUser?.totalPRsMerged ?? 0) / (updatedUser?.totalPRsCreated ?? 1)) * 100)
            : 0,
        },
      });
    }
    
    return NextResponse.json({
      success: true,
      source: "cache",
      stats: {
        totalPRsCreated: user.totalPRsCreated,
        totalPRsMerged: user.totalPRsMerged,
        totalExternalPRs: user.totalExternalPRs,
        totalIssuesCreated: user.totalIssuesCreated,
        totalCodeReviews: user.totalCodeReviews,
        topLanguages: user.topLanguages,
        topContributedRepos: user.topContributedRepos,
        mergeRate: user.totalPRsCreated > 0
          ? Math.round((user.totalPRsMerged! / user.totalPRsCreated) * 100)
          : 0,
      },
      lastSynced: user.lastGithubSync,
    });
    
  } catch (error) {
    console.error("Failed to fetch user stats:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch stats",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


