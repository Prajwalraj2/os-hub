/**
 * User Notification Preferences API
 * 
 * GET   /api/user/notifications/preferences - Get notification preferences
 * PATCH /api/user/notifications/preferences - Update preferences
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manages user's notification settings.
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - Get Notification Preferences
// ═══════════════════════════════════════════════════════════════════════════

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Get or create preferences
    let preferences = await prisma.notificationPreference.findUnique({
      where: { userId },
    });

    // Create default preferences if they don't exist
    if (!preferences) {
      preferences = await prisma.notificationPreference.create({
        data: { userId },
      });
    }

    return NextResponse.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Failed to get notification preferences:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to get notification preferences",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Notification Preferences
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request) {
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

    // Allowed fields to update
    const allowedFields = [
      "emailEnabled",
      "pushEnabled",
      "newIssuesInBookmarked",
      "programDeadlines",
      "prMerged",
      "streakMilestones",
      "programStatusChanges",
      "weeklyDigest",
      "systemAnnouncements",
      "emailFrequency",
      "quietHours",
      "timezone",
    ];

    // Build update data
    const updateData: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    // Upsert preferences
    const preferences = await prisma.notificationPreference.upsert({
      where: { userId },
      update: updateData,
      create: {
        userId,
        ...updateData,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Preferences updated",
      preferences,
    });
  } catch (error) {
    console.error("Failed to update notification preferences:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update notification preferences",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


