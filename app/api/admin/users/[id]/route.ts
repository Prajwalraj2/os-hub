/**
 * Admin API: Single User Operations
 * 
 * GET   /api/admin/users/[id] - Get user details
 * PATCH /api/admin/users/[id] - Update user (role)
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin operations on individual users.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * Note: Users cannot be deleted through API for safety.
 * Use database directly if needed.
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════
// GET - Get User Details
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        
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
        contributionStreak: true,
        topLanguages: true,
        topContributedRepos: true,
        
        // Sync
        lastGithubSync: true,
        
        // Relations
        _count: {
          select: {
            bookmarks: true,
            accounts: true,
            sessions: true,
          },
        },
        
        // Recent bookmarks
        bookmarks: {
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            project: {
              select: {
                id: true,
                fullName: true,
                stars: true,
              },
            },
          },
        },
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      user: {
        ...user,
        bookmarksCount: user._count.bookmarks,
        accountsCount: user._count.accounts,
        sessionsCount: user._count.sessions,
        recentBookmarks: user.bookmarks.map((b) => ({
          id: b.id,
          createdAt: b.createdAt,
          project: b.project,
        })),
        bookmarks: undefined,
        _count: undefined,
      },
    });
    
  } catch (error) {
    console.error("Failed to fetch user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch user" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update User (Role)
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { id } = await context.params;
    const body = await request.json();
    
    // Check user exists
    const existing = await prisma.user.findUnique({
      where: { id },
    });
    
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }
    
    // Prevent admin from demoting themselves
    if (id === admin.user.id && body.role === "user") {
      return NextResponse.json(
        { success: false, error: "You cannot demote yourself from admin" },
        { status: 400 }
      );
    }
    
    // Only allow updating role for now
    // Can add more fields later if needed
    const allowedFields = ["role"];
    const allowedRoles = ["user", "admin"];
    
    // Validate role
    if (body.role && !allowedRoles.includes(body.role)) {
      return NextResponse.json(
        { success: false, error: "Invalid role. Must be 'user' or 'admin'" },
        { status: 400 }
      );
    }
    
    // Build update data
    const updateData: Record<string, unknown> = {};
    
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }
    
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: "No valid fields to update" },
        { status: 400 }
      );
    }
    
    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        githubUsername: true,
      },
    });
    
    return NextResponse.json({
      success: true,
      message: `User role updated to "${user.role}"`,
      user,
    });
    
  } catch (error) {
    console.error("Failed to update user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update user" },
      { status: 500 }
    );
  }
}


