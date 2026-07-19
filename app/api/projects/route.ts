/**
 * API Route: Get Projects
 * 
 * GET /api/projects
 * 
 * Returns projects from our database with optional filtering.
 * This is the main endpoint for the Explore page.
 * 
 * Query Parameters:
 * - language: Filter by programming language (e.g., "TypeScript")
 * - minStars: Minimum stars (e.g., 1000)
 * - maxStars: Maximum stars
 * - hasGoodFirstIssues: "true" to only show repos with good first issues
 * - programSlug: Filter by program participation (e.g., "gsoc", "hacktoberfest")
 * - healthGrade: Filter by health grade (e.g., "A+", "A", "B")
 * - topic: Filter by topic (e.g., "react", "machine-learning")
 * - categoryId: Filter by Field/category. By default this includes the whole
 *     SUBTREE of that category (the node + all its descendants). Pair with
 *     groupOnly=true to restrict to projects tagged directly at that node.
 * - groupOnly: "true" to only match the exact categoryId (no descendants)
 * - sort: "stars" | "updated" | "created" | "name" | "health" (default: "stars")
 * - order: "asc" | "desc" (default: "desc")
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 100)
 *
 * Example:
 *   GET /api/projects?language=TypeScript&minStars=1000&hasGoodFirstIssues=true
 *   GET /api/projects?programSlug=gsoc&language=Python
 *   GET /api/projects?categoryId=<webdev-id>            (whole Web Dev subtree)
 *   GET /api/projects?categoryId=<webdev-id>&groupOnly=true  (tagged at Web Dev only)
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getSubtreeCategoryIds } from "@/lib/services/category";

export async function GET(request: Request) {
  try {
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    
    const language = searchParams.get("language");
    const minStars = searchParams.get("minStars");
    const maxStars = searchParams.get("maxStars");
    const hasGoodFirstIssues = searchParams.get("hasGoodFirstIssues");
    const programSlug = searchParams.get("programSlug");
    const healthGrade = searchParams.get("healthGrade");
    const topic = searchParams.get("topic");
    const categoryId = searchParams.get("categoryId");
    const groupOnly = searchParams.get("groupOnly");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "stars";
    const order = searchParams.get("order") || "desc";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    
    // Build WHERE clause
    const where: Prisma.ProjectWhereInput = {
      // Don't show archived projects by default
      isArchived: false,
    };
    
    // Language filter
    if (language) {
      where.language = language;
    }
    
    // Program filter - filter by program participation (GSoC, Hacktoberfest, etc.)
    if (programSlug) {
      where.programProjects = {
        some: {
          program: {
            slug: programSlug,
          },
        },
      };
    }
    
    // Health grade filter
    if (healthGrade) {
      where.healthGrade = healthGrade;
    }
    
    // Topic filter
    if (topic) {
      where.topics = {
        has: topic,
      };
    }
    
    // Stars filter
    if (minStars || maxStars) {
      where.stars = {};
      if (minStars) where.stars.gte = parseInt(minStars);
      if (maxStars) where.stars.lte = parseInt(maxStars);
    }
    
    // Good first issues filter
    if (hasGoodFirstIssues === "true") {
      where.hasGoodFirstIssues = true;
    }

    // Category (Field) filter
    // Default: match the whole subtree (node + descendants) via ancestorIds.
    // groupOnly=true: match only projects tagged directly at this node.
    if (categoryId) {
      if (groupOnly === "true") {
        where.categoryId = categoryId;
      } else {
        const subtreeIds = await getSubtreeCategoryIds(categoryId);
        // subtreeIds always includes the node itself; empty only if the id
        // doesn't exist — in which case nothing should match.
        where.categoryId = { in: subtreeIds.length ? subtreeIds : [categoryId] };
      }
    }

    // Search filter (searches name, description, owner)
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { owner: { contains: search, mode: "insensitive" } },
        { fullName: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Build ORDER BY clause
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
      case "issues":
        orderBy.goodFirstIssueCount = order as "asc" | "desc";
        break;
      default:
        orderBy.stars = "desc";
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Execute queries in parallel for better performance
    const [projects, totalCount] = await Promise.all([
      // Get projects
      prisma.project.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        // Select only the fields we need (better performance)
        select: {
          id: true,
          fullName: true,
          owner: true,
          name: true,
          description: true,
          avatarUrl: true,
          stars: true,
          forks: true,
          openIssues: true,
          language: true,
          topics: true,
          license: true,
          hasGoodFirstIssues: true,
          goodFirstIssueCount: true,
          healthScore: true,
          healthGrade: true,
          githubPushedAt: true,
          lastSyncedAt: true,
          // Field / category this project is tagged into (for the card tag)
          category: {
            select: {
              id: true,
              slug: true,
              name: true,
              icon: true,
            },
          },
          // Include program participation info
          programProjects: {
            select: {
              year: true,
              program: {
                select: {
                  slug: true,
                  shortName: true,
                  name: true,
                  primaryColor: true,
                },
              },
            },
          },
        },
      }),
      // Get total count for pagination
      prisma.project.count({ where }),
    ]);
    
    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    return NextResponse.json({
      success: true,
      
      // The projects
      data: projects,
      
      // Pagination info
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage,
        hasPrevPage,
      },
      
      // Applied filters (for debugging)
      filters: {
        language,
        minStars: minStars ? parseInt(minStars) : null,
        maxStars: maxStars ? parseInt(maxStars) : null,
        hasGoodFirstIssues: hasGoodFirstIssues === "true",
        programSlug,
        healthGrade,
        topic,
        categoryId,
        groupOnly: groupOnly === "true",
        search,
        sort,
        order,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch projects",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}



