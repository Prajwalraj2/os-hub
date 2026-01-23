/**
 * Admin API: Force Sync Project
 * 
 * POST /api/admin/projects/[id]/sync
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Triggers a manual sync for a specific project from GitHub.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * This will:
 * - Fetch latest data from GitHub API
 * - Update project stats (stars, forks, issues)
 * - Recalculate health score
 * - Fetch good first issues
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    
    // Get the project
    const project = await prisma.project.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        owner: true,
        name: true,
        lastSyncedAt: true,
      },
    });
    
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Fetch from GitHub API
    const githubToken = process.env.GITHUB_TOKEN;
    const headers: HeadersInit = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "OpenSource-Hub",
    };
    
    if (githubToken) {
      headers.Authorization = `Bearer ${githubToken}`;
    }
    
    // Fetch repo data
    const repoResponse = await fetch(
      `https://api.github.com/repos/${project.owner}/${project.name}`,
      { headers }
    );
    
    if (!repoResponse.ok) {
      if (repoResponse.status === 404) {
        // Mark as archived if repo not found
        await prisma.project.update({
          where: { id },
          data: { isArchived: true },
        });
        return NextResponse.json(
          { success: false, error: "Repository not found on GitHub. Marked as archived." },
          { status: 404 }
        );
      }
      throw new Error(`GitHub API error: ${repoResponse.status}`);
    }
    
    const repoData = await repoResponse.json();
    
    // Fetch good first issues count
    const issuesResponse = await fetch(
      `https://api.github.com/search/issues?q=repo:${project.fullName}+is:issue+is:open+label:"good first issue"&per_page=1`,
      { headers }
    );
    
    let goodFirstIssueCount = 0;
    if (issuesResponse.ok) {
      const issuesData = await issuesResponse.json();
      goodFirstIssueCount = issuesData.total_count || 0;
    }
    
    // Calculate health score (simplified version)
    const healthScore = calculateHealthScore({
      stars: repoData.stargazers_count,
      forks: repoData.forks_count,
      openIssues: repoData.open_issues_count,
      hasLicense: !!repoData.license,
      hasDescription: !!repoData.description,
      daysSinceUpdate: Math.floor(
        (Date.now() - new Date(repoData.pushed_at).getTime()) / (1000 * 60 * 60 * 24)
      ),
      isArchived: repoData.archived,
      goodFirstIssues: goodFirstIssueCount,
    });
    
    const healthGrade = getHealthGrade(healthScore);
    
    // Update project
    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        stars: repoData.stargazers_count,
        forks: repoData.forks_count,
        openIssues: repoData.open_issues_count,
        watchers: repoData.watchers_count,
        language: repoData.language,
        topics: repoData.topics || [],
        license: repoData.license?.spdx_id || null,
        isArchived: repoData.archived,
        description: repoData.description,
        homepageUrl: repoData.homepage || null,
        githubPushedAt: new Date(repoData.pushed_at),
        goodFirstIssueCount,
        hasGoodFirstIssues: goodFirstIssueCount > 0,
        healthScore,
        healthGrade,
        lastSyncedAt: new Date(),
      },
    });
    
    return NextResponse.json({
      success: true,
      message: "Project synced successfully",
      project: {
        id: updatedProject.id,
        fullName: updatedProject.fullName,
        stars: updatedProject.stars,
        forks: updatedProject.forks,
        openIssues: updatedProject.openIssues,
        goodFirstIssueCount: updatedProject.goodFirstIssueCount,
        healthScore: updatedProject.healthScore,
        healthGrade: updatedProject.healthGrade,
        lastSyncedAt: updatedProject.lastSyncedAt,
      },
      previousSync: project.lastSyncedAt,
    });
    
  } catch (error) {
    console.error("Failed to sync project:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to sync project",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// Health Score Calculation
// ═══════════════════════════════════════════════════════════════════════════

interface HealthParams {
  stars: number;
  forks: number;
  openIssues: number;
  hasLicense: boolean;
  hasDescription: boolean;
  daysSinceUpdate: number;
  isArchived: boolean;
  goodFirstIssues: number;
}

function calculateHealthScore(params: HealthParams): number {
  let score = 50; // Base score
  
  // Archived projects get low score
  if (params.isArchived) return 10;
  
  // Popularity (max +20)
  if (params.stars >= 10000) score += 20;
  else if (params.stars >= 1000) score += 15;
  else if (params.stars >= 100) score += 10;
  else if (params.stars >= 10) score += 5;
  
  // Activity (max +20)
  if (params.daysSinceUpdate <= 7) score += 20;
  else if (params.daysSinceUpdate <= 30) score += 15;
  else if (params.daysSinceUpdate <= 90) score += 10;
  else if (params.daysSinceUpdate <= 180) score += 5;
  else score -= 10; // Penalty for inactivity
  
  // Documentation (+10)
  if (params.hasDescription) score += 5;
  if (params.hasLicense) score += 5;
  
  // Contributor friendliness (+10)
  if (params.goodFirstIssues >= 10) score += 10;
  else if (params.goodFirstIssues >= 5) score += 7;
  else if (params.goodFirstIssues >= 1) score += 5;
  
  // Community engagement (+10)
  const forkRatio = params.forks / Math.max(params.stars, 1);
  if (forkRatio >= 0.2) score += 10;
  else if (forkRatio >= 0.1) score += 5;
  
  return Math.max(0, Math.min(100, score));
}

function getHealthGrade(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
}


