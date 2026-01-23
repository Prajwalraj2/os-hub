/**
 * Admin API: Projects List & Create
 * 
 * GET  /api/admin/projects - List all projects with admin details
 * POST /api/admin/projects - Add a new project by GitHub URL
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin-specific project management endpoints.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * GET Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 100)
 * - search: Search in name, owner, fullName
 * - language: Filter by programming language
 * - healthGrade: Filter by health grade
 * - hasGoodFirstIssues: Filter by good first issues
 * - isArchived: Filter by archived status
 * - sort: "stars" | "updated" | "created" | "name" | "health" | "synced"
 * - order: "asc" | "desc"
 * 
 * POST Body:
 * - githubUrl: Full GitHub URL (e.g., "https://github.com/vercel/next.js")
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List Projects (Admin View)
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const search = searchParams.get("search");
    const language = searchParams.get("language");
    const healthGrade = searchParams.get("healthGrade");
    const hasGoodFirstIssues = searchParams.get("hasGoodFirstIssues");
    const isArchived = searchParams.get("isArchived");
    const sort = searchParams.get("sort") || "createdAt";
    const order = searchParams.get("order") || "desc";
    
    // Build WHERE clause
    const where: Prisma.ProjectWhereInput = {};
    
    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { owner: { contains: search, mode: "insensitive" } },
        { fullName: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Language filter
    if (language) {
      where.language = language;
    }
    
    // Health grade filter
    if (healthGrade) {
      where.healthGrade = healthGrade;
    }
    
    // Good first issues filter
    if (hasGoodFirstIssues === "true") {
      where.hasGoodFirstIssues = true;
    } else if (hasGoodFirstIssues === "false") {
      where.hasGoodFirstIssues = false;
    }
    
    // Archived filter
    if (isArchived === "true") {
      where.isArchived = true;
    } else if (isArchived === "false") {
      where.isArchived = false;
    }
    
    // Build ORDER BY
    const orderBy: Prisma.ProjectOrderByWithRelationInput = {};
    switch (sort) {
      case "stars":
        orderBy.stars = order as "asc" | "desc";
        break;
      case "updated":
        orderBy.githubPushedAt = order as "asc" | "desc";
        break;
      case "created":
        orderBy.githubCreatedAt = order as "asc" | "desc";
        break;
      case "name":
        orderBy.name = order as "asc" | "desc";
        break;
      case "health":
        orderBy.healthScore = order as "asc" | "desc";
        break;
      case "synced":
        orderBy.lastSyncedAt = order as "asc" | "desc";
        break;
      case "createdAt":
      default:
        orderBy.createdAt = order as "asc" | "desc";
    }
    
    const skip = (page - 1) * limit;
    
    // Execute queries
    const [projects, totalCount] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          githubId: true,
          fullName: true,
          owner: true,
          name: true,
          description: true,
          avatarUrl: true,
          stars: true,
          forks: true,
          openIssues: true,
          watchers: true,
          language: true,
          topics: true,
          license: true,
          isArchived: true,
          isFork: true,
          hasGoodFirstIssues: true,
          goodFirstIssueCount: true,
          healthScore: true,
          healthGrade: true,
          syncTier: true,
          lastSyncedAt: true,
          githubCreatedAt: true,
          githubPushedAt: true,
          createdAt: true,
          updatedAt: true,
          // Include linked programs
          programProjects: {
            select: {
              id: true,
              year: true,
              program: {
                select: {
                  id: true,
                  slug: true,
                  shortName: true,
                  name: true,
                },
              },
            },
          },
          // Include bookmarks count
          _count: {
            select: { bookmarks: true },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    return NextResponse.json({
      success: true,
      data: projects.map((p) => ({
        ...p,
        bookmarksCount: p._count.bookmarks,
        _count: undefined,
      })),
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch admin projects:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Add New Project
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const body = await request.json();
    const { githubUrl } = body;
    
    if (!githubUrl) {
      return NextResponse.json(
        { success: false, error: "githubUrl is required" },
        { status: 400 }
      );
    }
    
    // Parse GitHub URL
    // Supports: https://github.com/owner/repo, github.com/owner/repo, owner/repo
    let owner: string;
    let repo: string;
    
    try {
      const cleaned = githubUrl.replace(/^https?:\/\//, "").replace(/^github\.com\//, "");
      const parts = cleaned.split("/").filter(Boolean);
      
      if (parts.length < 2) {
        throw new Error("Invalid format");
      }
      
      owner = parts[0];
      repo = parts[1].replace(/\.git$/, ""); // Remove .git suffix if present
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid GitHub URL format. Use: https://github.com/owner/repo" },
        { status: 400 }
      );
    }
    
    const fullName = `${owner}/${repo}`;
    
    // Check if project already exists
    const existing = await prisma.project.findUnique({
      where: { fullName },
    });
    
    if (existing) {
      return NextResponse.json(
        { success: false, error: "Project already exists", project: existing },
        { status: 409 }
      );
    }
    
    // Fetch project data from GitHub API
    const githubToken = process.env.GITHUB_TOKEN;
    const headers: HeadersInit = {
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "OpenSource-Hub",
    };
    
    if (githubToken) {
      headers.Authorization = `Bearer ${githubToken}`;
    }
    
    const githubResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}`,
      { headers }
    );
    
    if (!githubResponse.ok) {
      if (githubResponse.status === 404) {
        return NextResponse.json(
          { success: false, error: "Repository not found on GitHub" },
          { status: 404 }
        );
      }
      throw new Error(`GitHub API error: ${githubResponse.status}`);
    }
    
    const githubData = await githubResponse.json();
    
    // Create project in database
    const project = await prisma.project.create({
      data: {
        githubId: githubData.id,
        fullName: githubData.full_name,
        owner: githubData.owner.login,
        name: githubData.name,
        description: githubData.description,
        avatarUrl: githubData.owner.avatar_url,
        homepageUrl: githubData.homepage || null,
        stars: githubData.stargazers_count,
        forks: githubData.forks_count,
        openIssues: githubData.open_issues_count,
        watchers: githubData.watchers_count,
        language: githubData.language,
        topics: githubData.topics || [],
        license: githubData.license?.spdx_id || null,
        isArchived: githubData.archived,
        isFork: githubData.fork,
        githubCreatedAt: new Date(githubData.created_at),
        githubPushedAt: new Date(githubData.pushed_at),
        // Initial sync tier (will be calculated properly on full sync)
        syncTier: "warm",
        // Health score will be calculated on sync
        healthScore: null,
        healthGrade: null,
      },
    });
    
    return NextResponse.json({
      success: true,
      message: "Project added successfully",
      project,
    }, { status: 201 });
    
  } catch (error) {
    console.error("Failed to add project:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to add project",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


