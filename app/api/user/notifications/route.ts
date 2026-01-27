/**
 * User Notifications API
 * 
 * GET  /api/user/notifications - Get user's notifications
 * POST /api/user/notifications - Create a notification (internal use)
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manages user notifications.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * GET Query Parameters:
 * - type: Filter by type (new_issue, deadline_reminder, pr_merged, etc.)
 * - isRead: "true" | "false" to filter by read status
 * - page: Page number (default: 1)
 * - limit: Results per page (default: 20, max: 50)
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List User's Notifications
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
    const type = searchParams.get("type");
    const isReadParam = searchParams.get("isRead");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));

    // Build WHERE clause
    const where: {
      userId: string;
      type?: string;
      isRead?: boolean;
    } = { userId };

    if (type) {
      where.type = type;
    }

    if (isReadParam !== null) {
      where.isRead = isReadParam === "true";
    }

    const skip = (page - 1) * limit;

    // Fetch notifications
    const [notifications, totalCount, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      success: true,
      data: notifications,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      unreadCount,
    });
  } catch (error) {
    console.error("Failed to fetch notifications:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch notifications",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Create Notification (Internal API / Admin use)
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

    const body = await request.json();
    const { userId, type, title, message, url, metadata } = body;

    // For self-notifications or admin-created notifications
    const targetUserId = userId || session.user.id;

    // Only allow admins to create notifications for other users
    if (userId && userId !== session.user.id) {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { role: true },
      });

      if (user?.role !== "admin") {
        return NextResponse.json(
          { success: false, error: "Not authorized" },
          { status: 403 }
        );
      }
    }

    if (!type || !title || !message) {
      return NextResponse.json(
        { success: false, error: "type, title, and message are required" },
        { status: 400 }
      );
    }

    // Create notification
    const notification = await prisma.notification.create({
      data: {
        userId: targetUserId,
        type,
        title,
        message,
        url,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        notification,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to create notification:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create notification",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


