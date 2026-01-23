/**
 * API Route: Sync User's GitHub Data
 * 
 * POST /api/user/sync
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Force refresh user's GitHub data from the GitHub API.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Use this when:
 * - User clicks "Refresh" button
 * - User's data seems outdated
 * - After significant GitHub activity
 * 
 * This fetches:
 * - Profile info (bio, followers, etc.)
 * - Contribution stats (PRs, issues)
 * - Top languages and repos
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncUserGitHubData } from "@/lib/services/user-github";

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
    
    console.log(`📡 Manual sync requested for user ${userId}`);
    
    // Sync all GitHub data
    await syncUserGitHubData(userId);
    
    // Get updated user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        githubUsername: true,
        totalPRsCreated: true,
        totalPRsMerged: true,
        totalExternalPRs: true,
        totalIssuesCreated: true,
        topLanguages: true,
        topContributedRepos: true,
        lastGithubSync: true,
      },
    });
    
    return NextResponse.json({
      success: true,
      message: "GitHub data synced successfully",
      synced: {
        username: user?.githubUsername,
        stats: {
          prsCreated: user?.totalPRsCreated,
          prsMerged: user?.totalPRsMerged,
          externalPRs: user?.totalExternalPRs,
          issuesCreated: user?.totalIssuesCreated,
        },
        topLanguages: user?.topLanguages,
        topContributedRepos: user?.topContributedRepos,
        lastSyncedAt: user?.lastGithubSync,
      },
    });
    
  } catch (error) {
    console.error("Failed to sync user data:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to sync GitHub data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/user/sync
 * 
 * Returns info about sync status
 */
export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }
    
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        githubUsername: true,
        lastGithubSync: true,
      },
    });
    
    const lastSync = user?.lastGithubSync;
    const minutesSinceSync = lastSync
      ? Math.round((Date.now() - lastSync.getTime()) / 1000 / 60)
      : null;
    
    return NextResponse.json({
      success: true,
      syncStatus: {
        username: user?.githubUsername,
        lastSynced: lastSync,
        minutesSinceSync,
        isStale: minutesSinceSync === null || minutesSinceSync > 60,
      },
      usage: {
        method: "POST /api/user/sync",
        description: "Force refresh GitHub data",
      },
    });
    
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to get sync status" },
      { status: 500 }
    );
  }
}


