/**
 * User Bookmark by Project API
 * 
 * GET    /api/user/bookmarks/[projectId] - Check if project is bookmarked
 * DELETE /api/user/bookmarks/[projectId] - Remove bookmark
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manage individual bookmark for a specific project.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ projectId: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════
// GET - Check if Project is Bookmarked
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }
    
    const { projectId } = await params;
    const userId = session.user.id;
    
    // Check if bookmark exists
    const bookmark = await prisma.bookmark.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
      select: {
        id: true,
        createdAt: true,
      },
    });
    
    return NextResponse.json({
      success: true,
      isBookmarked: !!bookmark,
      bookmark: bookmark || null,
    });
    
  } catch (error) {
    console.error("Failed to check bookmark:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to check bookmark status",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Remove Bookmark
// ═══════════════════════════════════════════════════════════════════════════

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }
    
    const { projectId } = await params;
    const userId = session.user.id;
    
    // Check if bookmark exists
    const bookmark = await prisma.bookmark.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
      include: {
        project: {
          select: { fullName: true },
        },
      },
    });
    
    if (!bookmark) {
      return NextResponse.json(
        { success: false, error: "Bookmark not found" },
        { status: 404 }
      );
    }
    
    // Delete bookmark
    await prisma.bookmark.delete({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });
    
    return NextResponse.json({
      success: true,
      message: `Removed ${bookmark.project.fullName} from bookmarks`,
    });
    
  } catch (error) {
    console.error("Failed to remove bookmark:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to remove bookmark",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

