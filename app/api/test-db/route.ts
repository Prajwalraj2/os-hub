/**
 * Test Database Connection
 * 
 * GET /api/test-db
 * 
 * This route tests if the database is connected properly.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Try to count projects (will be 0 initially)
    const projectCount = await prisma.project.count();

    return NextResponse.json({
      success: true,
      message: "Database connected successfully! 🎉",
      projectCount,
    });
  } catch (error) {
    console.error("Database connection error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

