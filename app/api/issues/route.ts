/**
 * API Route: Get Issues
 * 
 * GET /api/issues
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Returns beginner-friendly issues from our database.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Query Parameters:
 * - projectId: Filter by project ID
 * - projectFullName: Filter by project full name (e.g., "vercel/next.js")
 * - state: "open" | "closed" | "all" (default: "open")
 * - label: Filter by specific label (e.g., "good first issue")
 * - sort: "created" | "updated" | "comments" (default: "created")
 * - order: "asc" | "desc" (default: "desc")
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 100)
 * 
 * Example:
 *   GET /api/issues?projectFullName=vercel/next.js&state=open
 *   GET /api/issues?label=good+first+issue&limit=50
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    
    const projectId = searchParams.get("projectId");
    const projectFullName = searchParams.get("projectFullName");
    const state = searchParams.get("state") || "open";
    const label = searchParams.get("label");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "created";
    const order = searchParams.get("order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    
    // Build WHERE clause
    const where: Prisma.IssueWhereInput = {};
    
    // Filter by project
    if (projectId) {
      where.projectId = projectId;
    } else if (projectFullName) {
      // Look up project by full name
      const project = await prisma.project.findUnique({
        where: { fullName: projectFullName },
        select: { id: true },
      });
      
      if (!project) {
        return NextResponse.json(
          { success: false, error: `Project not found: ${projectFullName}` },
          { status: 404 }
        );
      }
      
      where.projectId = project.id;
    }
    
    // Filter by state
    if (state !== "all") {
      where.state = state;
    }
    
    // Filter by label (check if label array contains the label)
    if (label) {
      where.labels = {
        has: label,
      };
    }
    
    // Search in title
    if (search) {
      where.title = {
        contains: search,
        mode: "insensitive",
      };
    }
    
    // Build ORDER BY clause
    const orderBy: Prisma.IssueOrderByWithRelationInput = {};
    switch (sort) {
      case "created":
        orderBy.githubCreatedAt = order as "asc" | "desc";
        break;
      case "updated":
        orderBy.githubUpdatedAt = order as "asc" | "desc";
        break;
      case "comments":
        orderBy.comments = order as "asc" | "desc";
        break;
      default:
        orderBy.githubCreatedAt = "desc";
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Execute queries in parallel
    const [issues, totalCount] = await Promise.all([
      prisma.issue.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        // Include project info
        include: {
          project: {
            select: {
              id: true,
              fullName: true,
              owner: true,
              name: true,
              avatarUrl: true,
              language: true,
              stars: true,
            },
          },
        },
      }),
      prisma.issue.count({ where }),
    ]);
    
    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    // ═══════════════════════════════════════════════════════════════════════
    // IMPORTANT: Convert BigInt to String for JSON serialization
    // ═══════════════════════════════════════════════════════════════════════
    // JavaScript's JSON.stringify() cannot serialize BigInt values.
    // Prisma returns BigInt for large integer fields (like GitHub issue IDs).
    // We must convert them to strings before sending as JSON.
    const serializedIssues = issues.map((issue) => ({
      ...issue,
      githubId: issue.githubId.toString(), // Convert BigInt → String
    }));
    
    return NextResponse.json({
      success: true,
      
      data: serializedIssues,
      
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
      
      filters: {
        projectId,
        projectFullName,
        state,
        label,
        search,
        sort,
        order,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch issues:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch issues",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}




