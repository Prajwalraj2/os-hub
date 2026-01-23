/**
 * Admin API: Users List
 * 
 * GET /api/admin/users - List all users
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin-specific user management endpoints.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * Query Parameters:
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 100)
 * - search: Search in name, email, username
 * - role: Filter by role ("user" | "admin")
 * - sort: "created" | "name" | "email" | "prs" | "synced"
 * - order: "asc" | "desc"
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100);
    const search = searchParams.get("search");
    const role = searchParams.get("role");
    const sort = searchParams.get("sort") || "createdAt";
    const order = searchParams.get("order") || "desc";
    
    // Build WHERE clause
    const where: Prisma.UserWhereInput = {};
    
    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { githubUsername: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Role filter
    if (role) {
      where.role = role;
    }
    
    // Build ORDER BY
    const orderBy: Prisma.UserOrderByWithRelationInput = {};
    switch (sort) {
      case "name":
        orderBy.name = order as "asc" | "desc";
        break;
      case "email":
        orderBy.email = order as "asc" | "desc";
        break;
      case "prs":
        orderBy.totalPRsMerged = order as "asc" | "desc";
        break;
      case "synced":
        orderBy.lastGithubSync = order as "asc" | "desc";
        break;
      case "createdAt":
      default:
        orderBy.createdAt = order as "asc" | "desc";
    }
    
    const skip = (page - 1) * limit;
    
    // Execute queries
    const [users, totalCount, adminCount, userCount] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          createdAt: true,
          
          // GitHub info
          githubId: true,
          githubUsername: true,
          githubBio: true,
          githubLocation: true,
          githubFollowers: true,
          githubPublicRepos: true,
          
          // Contribution stats
          totalPRsCreated: true,
          totalPRsMerged: true,
          totalExternalPRs: true,
          totalIssuesCreated: true,
          topLanguages: true,
          
          // Sync
          lastGithubSync: true,
          
          // Bookmarks
          _count: {
            select: { bookmarks: true },
          },
        },
      }),
      prisma.user.count({ where }),
      prisma.user.count({ where: { role: "admin" } }),
      prisma.user.count({ where: { role: "user" } }),
    ]);
    
    const totalPages = Math.ceil(totalCount / limit);
    
    return NextResponse.json({
      success: true,
      data: users.map((u) => ({
        ...u,
        bookmarksCount: u._count.bookmarks,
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
      stats: {
        totalUsers: totalCount,
        adminCount,
        userCount,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}


