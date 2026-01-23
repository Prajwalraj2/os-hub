/**
 * Admin API: Dashboard Statistics
 * 
 * GET /api/admin/stats
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns comprehensive statistics for the admin dashboard.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * Response includes:
 * - Total counts (projects, programs, users)
 * - Language distribution
 * - Health grade distribution
 * - Recent activity
 * - Sync status
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  // Check admin authentication
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    // Execute all count queries in parallel for better performance
    const [
      // Basic counts
      totalProjects,
      totalPrograms,
      totalUsers,
      totalAdmins,
      
      // Project stats
      activeProjects,
      archivedProjects,
      projectsWithGoodFirstIssues,
      
      // Health distribution
      healthAPlus,
      healthA,
      healthB,
      healthC,
      healthD,
      healthF,
      
      // Language distribution (top 10)
      languageDistribution,
      
      // Recent activity
      recentProjects,
      recentUsers,
      
      // Sync stats
      projectsNeverSynced,
      projectsSyncedToday,
    ] = await Promise.all([
      // Basic counts
      prisma.project.count(),
      prisma.program.count(),
      prisma.user.count(),
      prisma.user.count({ where: { role: "admin" } }),
      
      // Project stats
      prisma.project.count({ where: { isArchived: false } }),
      prisma.project.count({ where: { isArchived: true } }),
      prisma.project.count({ where: { hasGoodFirstIssues: true } }),
      
      // Health distribution
      prisma.project.count({ where: { healthGrade: "A+" } }),
      prisma.project.count({ where: { healthGrade: "A" } }),
      prisma.project.count({ where: { healthGrade: "B" } }),
      prisma.project.count({ where: { healthGrade: "C" } }),
      prisma.project.count({ where: { healthGrade: "D" } }),
      prisma.project.count({ where: { healthGrade: "F" } }),
      
      // Language distribution
      prisma.project.groupBy({
        by: ["language"],
        _count: { language: true },
        orderBy: { _count: { language: "desc" } },
        take: 10,
        where: { language: { not: null } },
      }),
      
      // Recent activity - projects added in last 7 days
      prisma.project.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      
      // Recent users - joined in last 7 days
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          },
        },
      }),
      
      // Sync stats
      prisma.project.count({ where: { lastSyncedAt: null } }),
      prisma.project.count({
        where: {
          lastSyncedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);
    
    // Calculate total stars and forks
    const aggregates = await prisma.project.aggregate({
      _sum: {
        stars: true,
        forks: true,
        openIssues: true,
        goodFirstIssueCount: true,
      },
      _avg: {
        healthScore: true,
      },
    });
    
    return NextResponse.json({
      success: true,
      stats: {
        // Overview counts
        overview: {
          totalProjects,
          totalPrograms,
          totalUsers,
          totalAdmins,
          activeProjects,
          archivedProjects,
        },
        
        // Aggregated metrics
        metrics: {
          totalStars: aggregates._sum.stars || 0,
          totalForks: aggregates._sum.forks || 0,
          totalOpenIssues: aggregates._sum.openIssues || 0,
          totalGoodFirstIssues: aggregates._sum.goodFirstIssueCount || 0,
          projectsWithGoodFirstIssues,
          averageHealthScore: Math.round(aggregates._avg.healthScore || 0),
        },
        
        // Health grade distribution
        healthDistribution: {
          "A+": healthAPlus,
          "A": healthA,
          "B": healthB,
          "C": healthC,
          "D": healthD,
          "F": healthF,
        },
        
        // Top languages
        topLanguages: languageDistribution.map((l) => ({
          language: l.language,
          count: l._count.language,
        })),
        
        // Recent activity (last 7 days)
        recentActivity: {
          newProjects: recentProjects,
          newUsers: recentUsers,
        },
        
        // Sync status
        syncStatus: {
          neverSynced: projectsNeverSynced,
          syncedToday: projectsSyncedToday,
          lastChecked: new Date().toISOString(),
        },
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch admin stats:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch statistics",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


