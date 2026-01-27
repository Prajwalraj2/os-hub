/**
 * User Bookmarks API
 * 
 * GET  /api/user/bookmarks - List user's bookmarked projects
 * POST /api/user/bookmarks - Add a project to bookmarks
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manage user's saved/bookmarked projects for quick access.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * GET Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 50)
 * - sort: "recent" | "stars" | "name" (default: "recent")
 * 
 * POST Body:
 * - projectId: The project ID to bookmark
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List User's Bookmarks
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
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const sort = searchParams.get("sort") || "recent";
    
    // Build order by based on sort option
    type OrderByType = {
      createdAt?: "asc" | "desc";
      project?: {
        stars?: "asc" | "desc";
        name?: "asc" | "desc";
      };
    };
    
    let orderBy: OrderByType = { createdAt: "desc" };
    
    switch (sort) {
      case "stars":
        orderBy = { project: { stars: "desc" } };
        break;
      case "name":
        orderBy = { project: { name: "asc" } };
        break;
      case "recent":
      default:
        orderBy = { createdAt: "desc" };
    }
    
    const skip = (page - 1) * limit;
    
    // Fetch bookmarks with project details
    const [bookmarks, totalCount] = await Promise.all([
      prisma.bookmark.findMany({
        where: { userId },
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          createdAt: true,
          project: {
            select: {
              id: true,
              fullName: true,
              owner: true,
              name: true,
              description: true,
              avatarUrl: true,
              stars: true,
              forks: true,
              language: true,
              topics: true,
              hasGoodFirstIssues: true,
              goodFirstIssueCount: true,
              healthScore: true,
              healthGrade: true,
              isArchived: true,
              githubPushedAt: true,
            },
          },
        },
      }),
      prisma.bookmark.count({ where: { userId } }),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    return NextResponse.json({
      success: true,
      data: bookmarks,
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
    console.error("Failed to fetch bookmarks:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to fetch bookmarks",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Add Bookmark
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }
    
    const userId = session.user.id;
    const body = await request.json();
    const { projectId } = body;
    
    if (!projectId) {
      return NextResponse.json(
        { success: false, error: "projectId is required" },
        { status: 400 }
      );
    }
    
    // Check if project exists
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, fullName: true },
    });
    
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found" },
        { status: 404 }
      );
    }
    
    // Check if already bookmarked
    const existing = await prisma.bookmark.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });
    
    if (existing) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Project already bookmarked",
          bookmark: existing,
        },
        { status: 409 }
      );
    }
    
    // Create bookmark
    const bookmark = await prisma.bookmark.create({
      data: {
        userId,
        projectId,
      },
      include: {
        project: {
          select: {
            id: true,
            fullName: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });
    
    return NextResponse.json({
      success: true,
      message: `Bookmarked ${project.fullName}`,
      bookmark,
    }, { status: 201 });
    
  } catch (error) {
    console.error("Failed to add bookmark:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to add bookmark",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

