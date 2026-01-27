/**
 * User Program Tracking API
 * 
 * GET  /api/user/programs - Get all programs user is tracking
 * POST /api/user/programs - Start tracking a program
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Manages user's tracked programs with status and reminders.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * GET Query Parameters:
 * - status: Filter by status (interested, preparing, applied, accepted, etc.)
 * - hasUpcomingDeadline: "true" to only show with upcoming deadlines
 * 
 * POST Body:
 * - programId: ID of the program to track
 * - status: Initial status (default: "interested")
 * - notes: Optional notes
 * - reminderDays: Array of days before deadline to remind (default: [7, 3, 1])
 */

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - List User's Tracked Programs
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
    const status = searchParams.get("status");
    const hasUpcomingDeadline = searchParams.get("hasUpcomingDeadline") === "true";

    // Build WHERE clause
    const where: {
      userId: string;
      status?: string;
      program?: {
        applicationCloseDate?: { gte: Date };
      };
    } = { userId };

    if (status) {
      where.status = status;
    }

    if (hasUpcomingDeadline) {
      where.program = {
        applicationCloseDate: { gte: new Date() },
      };
    }

    // Fetch tracked programs with program details
    const trackedPrograms = await prisma.userProgramTracking.findMany({
      where,
      orderBy: [
        { program: { applicationCloseDate: "asc" } },
        { createdAt: "desc" },
      ],
      include: {
        program: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            logo: true,
            primaryColor: true,
            website: true,
            applyUrl: true,
            category: true,
            status: true,
            applicationOpenDate: true,
            applicationCloseDate: true,
            programStartDate: true,
            programEndDate: true,
            isPaid: true,
            stipendMin: true,
            stipendMax: true,
            stipendCurrency: true,
            isActive: true,
          },
        },
      },
    });

    // Calculate days until deadline for each
    const now = new Date();
    const programsWithDeadline = trackedPrograms.map((tracking) => ({
      ...tracking,
      daysUntilDeadline: tracking.program.applicationCloseDate
        ? Math.ceil(
            (tracking.program.applicationCloseDate.getTime() - now.getTime()) /
              (1000 * 60 * 60 * 24)
          )
        : null,
    }));

    // Get status counts
    const statusCounts = await prisma.userProgramTracking.groupBy({
      by: ["status"],
      where: { userId },
      _count: { status: true },
    });

    const countsByStatus = statusCounts.reduce(
      (acc, item) => {
        acc[item.status] = item._count.status;
        return acc;
      },
      {} as Record<string, number>
    );

    return NextResponse.json({
      success: true,
      data: programsWithDeadline,
      totalCount: trackedPrograms.length,
      countsByStatus,
    });
  } catch (error) {
    console.error("Failed to fetch tracked programs:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch tracked programs",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Start Tracking a Program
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
    const { programId, status = "interested", notes, reminderDays = [7, 3, 1] } = body;

    if (!programId) {
      return NextResponse.json(
        { success: false, error: "programId is required" },
        { status: 400 }
      );
    }

    // Check if program exists
    const program = await prisma.program.findUnique({
      where: { id: programId },
      select: { id: true, name: true },
    });

    if (!program) {
      return NextResponse.json(
        { success: false, error: "Program not found" },
        { status: 404 }
      );
    }

    // Check if already tracking
    const existing = await prisma.userProgramTracking.findUnique({
      where: {
        userId_programId: { userId, programId },
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: "Already tracking this program",
          tracking: existing,
        },
        { status: 409 }
      );
    }

    // Create tracking
    const tracking = await prisma.userProgramTracking.create({
      data: {
        userId,
        programId,
        status,
        notes,
        reminderDays,
      },
      include: {
        program: {
          select: {
            id: true,
            slug: true,
            name: true,
            shortName: true,
            applicationCloseDate: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Now tracking ${program.name}`,
        tracking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to track program:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to track program",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


