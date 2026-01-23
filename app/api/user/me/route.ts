/**
 * API Route: Get Current User
 * 
 * GET /api/user/me
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns the currently logged-in user's profile and GitHub data.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: User must be authenticated
 * 
 * Response includes:
 * - Basic profile (name, email, image)
 * - GitHub profile (username, bio, followers)
 * - Contribution stats (PRs, issues, languages)
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { syncUserGitHubData, isUserDataStale } from "@/lib/services/user-github";

export async function GET() {
  try {
    // Get current session
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    
    // Get user from database
    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        createdAt: true,
        
        // GitHub profile
        githubId: true,
        githubUsername: true,
        githubBio: true,
        githubLocation: true,
        githubCompany: true,
        githubWebsite: true,
        githubTwitter: true,
        githubFollowers: true,
        githubFollowing: true,
        githubPublicRepos: true,
        githubCreatedAt: true,
        
        // Contribution stats
        totalPRsCreated: true,
        totalPRsMerged: true,
        totalExternalPRs: true,
        totalIssuesCreated: true,
        totalCodeReviews: true,
        topLanguages: true,
        topContributedRepos: true,
        
        // Sync metadata
        lastGithubSync: true,
        
        // Bookmarks count
        _count: {
          select: { bookmarks: true },
        },
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }
    
    // Check if data is stale and sync in background if needed
    // We return cached data immediately for fast response
    if (await isUserDataStale(userId)) {
      // Sync in background (don't await)
      syncUserGitHubData(userId).catch((err) => {
        console.error("Background sync failed:", err);
      });
    }
    
    return NextResponse.json({
      success: true,
      user: {
        ...user,
        bookmarksCount: user._count.bookmarks,
        _count: undefined, // Remove internal field
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch user:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch user",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


