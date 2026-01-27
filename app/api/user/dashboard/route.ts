/**
 * User Dashboard API
 * 
 * GET /api/user/dashboard - Aggregated dashboard data
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns all data needed for the user's dashboard in a single request.
 * Optimized for dashboard page load performance.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Response includes:
 * - User profile summary
 * - Contribution statistics
 * - Bookmarks (count + recent 5)
 * - Upcoming program deadlines
 * - Recommended projects (based on user's top languages)
 * - Recent good first issues
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    const now = new Date();
    
    // ═══════════════════════════════════════════════════════════════════════
    // FETCH ALL DATA IN PARALLEL
    // ═══════════════════════════════════════════════════════════════════════
    
    const [
      user,
      bookmarksData,
      upcomingPrograms,
      recentIssues,
    ] = await Promise.all([
      // 1. User profile & stats
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          githubUsername: true,
          githubBio: true,
          githubFollowers: true,
          githubPublicRepos: true,
          totalPRsCreated: true,
          totalPRsMerged: true,
          totalExternalPRs: true,
          totalIssuesCreated: true,
          totalCodeReviews: true,
          contributionStreak: true,
          topLanguages: true,
          topContributedRepos: true,
          lastGithubSync: true,
          createdAt: true,
        },
      }),
      
      // 2. Bookmarks (count + recent 5)
      prisma.bookmark.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          createdAt: true,
          project: {
            select: {
              id: true,
              fullName: true,
              name: true,
              avatarUrl: true,
              stars: true,
              language: true,
              goodFirstIssueCount: true,
            },
          },
        },
      }),
      
      // 3. Upcoming program deadlines (next 30 days)
      prisma.program.findMany({
        where: {
          isActive: true,
          applicationCloseDate: {
            gte: now,
            lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        },
        orderBy: { applicationCloseDate: "asc" },
        take: 5,
        select: {
          id: true,
          slug: true,
          name: true,
          shortName: true,
          logo: true,
          primaryColor: true,
          applicationCloseDate: true,
          programStartDate: true,
          status: true,
          isPaid: true,
          stipendMin: true,
          stipendMax: true,
          stipendCurrency: true,
        },
      }),
      
      // 4. Recent good first issues (from all projects)
      prisma.issue.findMany({
        where: {
          state: "open",
          labels: { has: "good first issue" },
        },
        orderBy: { githubCreatedAt: "desc" },
        take: 10,
        select: {
          id: true,
          title: true,
          url: true,
          labels: true,
          comments: true,
          githubCreatedAt: true,
          project: {
            select: {
              id: true,
              fullName: true,
              avatarUrl: true,
              language: true,
            },
          },
        },
      }),
    ]);
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // GET BOOKMARK COUNT
    // ═══════════════════════════════════════════════════════════════════════
    
    const bookmarksCount = await prisma.bookmark.count({ where: { userId } });
    
    // ═══════════════════════════════════════════════════════════════════════
    // GET RECOMMENDED PROJECTS (Based on user's top languages)
    // ═══════════════════════════════════════════════════════════════════════
    
    let recommendedProjects: typeof recentIssues[0]["project"][] = [];
    
    if (user.topLanguages && user.topLanguages.length > 0) {
      recommendedProjects = await prisma.project.findMany({
        where: {
          language: { in: user.topLanguages },
          hasGoodFirstIssues: true,
          isArchived: false,
          // Exclude already bookmarked projects
          NOT: {
            bookmarks: {
              some: { userId },
            },
          },
        },
        orderBy: [
          { goodFirstIssueCount: "desc" },
          { stars: "desc" },
        ],
        take: 6,
        select: {
          id: true,
          fullName: true,
          name: true,
          description: true,
          avatarUrl: true,
          stars: true,
          forks: true,
          language: true,
          topics: true,
          goodFirstIssueCount: true,
          healthGrade: true,
        },
      });
    }
    
    // If no recommendations from languages, get popular projects
    if (recommendedProjects.length === 0) {
      recommendedProjects = await prisma.project.findMany({
        where: {
          hasGoodFirstIssues: true,
          isArchived: false,
        },
        orderBy: [
          { goodFirstIssueCount: "desc" },
          { stars: "desc" },
        ],
        take: 6,
        select: {
          id: true,
          fullName: true,
          name: true,
          description: true,
          avatarUrl: true,
          stars: true,
          forks: true,
          language: true,
          topics: true,
          goodFirstIssueCount: true,
          healthGrade: true,
        },
      });
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // CALCULATE DERIVED STATS
    // ═══════════════════════════════════════════════════════════════════════
    
    const mergeRate = user.totalPRsCreated && user.totalPRsCreated > 0
      ? Math.round((user.totalPRsMerged || 0) / user.totalPRsCreated * 100)
      : 0;
    
    // Calculate days until each deadline
    const deadlines = upcomingPrograms.map((program) => ({
      ...program,
      daysLeft: program.applicationCloseDate
        ? Math.ceil((program.applicationCloseDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        : null,
    }));
    
    // ═══════════════════════════════════════════════════════════════════════
    // RETURN AGGREGATED RESPONSE
    // ═══════════════════════════════════════════════════════════════════════
    
    return NextResponse.json({
      success: true,
      
      // User profile summary
      user: {
        id: user.id,
        name: user.name,
        image: user.image,
        githubUsername: user.githubUsername,
        githubBio: user.githubBio,
        memberSince: user.createdAt,
      },
      
      // Contribution stats
      stats: {
        totalPRsCreated: user.totalPRsCreated || 0,
        totalPRsMerged: user.totalPRsMerged || 0,
        totalExternalPRs: user.totalExternalPRs || 0,
        totalIssuesCreated: user.totalIssuesCreated || 0,
        totalCodeReviews: user.totalCodeReviews || 0,
        contributionStreak: user.contributionStreak || 0,
        mergeRate,
        topLanguages: user.topLanguages || [],
        topContributedRepos: user.topContributedRepos || [],
        lastSynced: user.lastGithubSync,
      },
      
      // Bookmarks
      bookmarks: {
        count: bookmarksCount,
        recent: bookmarksData,
      },
      
      // Upcoming deadlines
      upcomingDeadlines: deadlines,
      
      // Recommended projects
      recommendedProjects,
      
      // Recent good first issues
      recentIssues,
      
      // Metadata
      fetchedAt: now.toISOString(),
    });
    
  } catch (error) {
    console.error("Failed to fetch dashboard data:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to fetch dashboard data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

