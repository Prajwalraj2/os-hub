/**
 * API Route: Get User's Pull Requests
 * 
 * GET /api/user/prs
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns the current user's pull requests from GitHub.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Query Parameters:
 * - state: "open" | "closed" | "merged" | "all" (default: "all")
 * - external: "true" to only show PRs to other people's repos
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 100)
 * 
 * Example:
 *   GET /api/user/prs?state=merged&external=true
 *   GET /api/user/prs?page=2&limit=10
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { fetchUserPRs } from "@/lib/services/user-github";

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
    const state = (searchParams.get("state") || "all") as "open" | "closed" | "merged" | "all";
    const externalOnly = searchParams.get("external") === "true";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    
    // Fetch PRs from GitHub
    const { prs, totalCount } = await fetchUserPRs(userId, {
      state,
      externalOnly,
      page,
      limit,
    });
    
    // Calculate pagination
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return NextResponse.json({
      success: true,
      
      data: prs,
      
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
      
      filters: {
        state,
        externalOnly,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch user PRs:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch pull requests",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


