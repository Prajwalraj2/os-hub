/**
 * Public Events API - Statistics
 * 
 * GET /api/events/stats - Get event statistics
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    
    // Get all active events
    const events = await prisma.event.findMany({
      where: { isActive: true },
      select: {
        startDate: true,
        endDate: true,
        eventType: true,
        continent: true,
        format: true,
      },
    });
    
    // Calculate statistics
    let upcoming = 0;
    let ongoing = 0;
    let past = 0;
    const byType: Record<string, number> = {};
    const byContinent: Record<string, number> = {};
    const byFormat: Record<string, number> = {};
    
    for (const event of events) {
      // Status calculation
      if (event.startDate) {
        const start = new Date(event.startDate);
        const end = event.endDate ? new Date(event.endDate) : start;
        
        if (now < start) {
          upcoming++;
        } else if (now > end) {
          past++;
        } else {
          ongoing++;
        }
      }
      
      // Type aggregation
      if (event.eventType) {
        byType[event.eventType] = (byType[event.eventType] || 0) + 1;
      }
      
      // Continent aggregation
      if (event.continent) {
        byContinent[event.continent] = (byContinent[event.continent] || 0) + 1;
      }
      
      // Format aggregation
      if (event.format) {
        byFormat[event.format] = (byFormat[event.format] || 0) + 1;
      }
    }
    
    return NextResponse.json({
      success: true,
      data: {
        total: events.length,
        upcoming,
        ongoing,
        past,
        byType,
        byContinent,
        byFormat,
      },
    });
  } catch (error) {
    console.error("Error fetching event stats:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch event statistics" },
      { status: 500 }
    );
  }
}
