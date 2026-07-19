/**
 * User Program Tracking - Individual Program API
 * 
 * GET    /api/user/programs/[programId] - Get tracking status for a program
 * PATCH  /api/user/programs/[programId] - Update tracking (status, notes, reminders)
 * DELETE /api/user/programs/[programId] - Stop tracking a program
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manage individual program tracking.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * PATCH Body (all optional):
 * - status: New status
 * - notes: Updated notes
 * - reminderDays: Updated reminder days array
 * - remindersEnabled: Enable/disable reminders
 * - applicationUrl: Link to user's application
 * - appliedAt: Date when user applied
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ programId: string }>;
}

// ═══════════════════════════════════════════════════════════════════════════
// GET - Get Tracking Status for a Program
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

    const { programId } = await params;
    const userId = session.user.id;

    // Get tracking status
    const tracking = await prisma.userProgramTracking.findUnique({
      where: {
        userId_programId: { userId, programId },
      },
      include: {
        program: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            logo: true,
            primaryColor: true,
            applicationCloseDate: true,
            programStartDate: true,
            status: true,
          },
        },
      },
    });

    if (!tracking) {
      return NextResponse.json({
        success: true,
        isTracking: false,
        tracking: null,
      });
    }

    // Calculate days until deadline
    const now = new Date();
    const daysUntilDeadline = tracking.program.applicationCloseDate
      ? Math.ceil(
          (tracking.program.applicationCloseDate.getTime() - now.getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : null;

    return NextResponse.json({
      success: true,
      isTracking: true,
      tracking: {
        ...tracking,
        daysUntilDeadline,
      },
    });
  } catch (error) {
    console.error("Failed to get program tracking:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to get program tracking",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PATCH - Update Tracking
// ═══════════════════════════════════════════════════════════════════════════

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { programId } = await params;
    const userId = session.user.id;
    const body = await request.json();

    // Check if tracking exists
    const existing = await prisma.userProgramTracking.findUnique({
      where: {
        userId_programId: { userId, programId },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Not tracking this program" },
        { status: 404 }
      );
    }

    // Build update data
    const updateData: {
      status?: string;
      notes?: string;
      reminderDays?: number[];
      remindersEnabled?: boolean;
      applicationUrl?: string;
      appliedAt?: Date | null;
      resultReceivedAt?: Date | null;
    } = {};

    // Allowed fields to update
    const allowedFields = [
      "status",
      "notes",
      "reminderDays",
      "remindersEnabled",
      "applicationUrl",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (updateData as Record<string, unknown>)[field] = body[field];
      }
    }

    // Handle date fields
    if (body.appliedAt !== undefined) {
      updateData.appliedAt = body.appliedAt ? new Date(body.appliedAt) : null;
    }
    if (body.resultReceivedAt !== undefined) {
      updateData.resultReceivedAt = body.resultReceivedAt
        ? new Date(body.resultReceivedAt)
        : null;
    }

    // Update tracking
    const tracking = await prisma.userProgramTracking.update({
      where: {
        userId_programId: { userId, programId },
      },
      data: updateData,
      include: {
        program: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Tracking updated",
      tracking,
    });
  } catch (error) {
    console.error("Failed to update program tracking:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update program tracking",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// DELETE - Stop Tracking a Program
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

    const { programId } = await params;
    const userId = session.user.id;

    // Check if tracking exists
    const existing = await prisma.userProgramTracking.findUnique({
      where: {
        userId_programId: { userId, programId },
      },
      include: {
        program: {
          select: { name: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Not tracking this program" },
        { status: 404 }
      );
    }

    // Delete tracking
    await prisma.userProgramTracking.delete({
      where: {
        userId_programId: { userId, programId },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Stopped tracking ${existing.program.name}`,
    });
  } catch (error) {
    console.error("Failed to delete program tracking:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete program tracking",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


