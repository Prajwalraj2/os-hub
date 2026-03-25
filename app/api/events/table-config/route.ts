/**
 * Public Events API - Table Configuration
 * 
 * GET /api/events/table-config - Get public table column configuration
 * 
 * This returns the admin-configured table columns for the public events table.
 * Only visible columns are returned.
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  EVENT_TABLE_CONFIG_KEY,
  DEFAULT_EVENT_TABLE_CONFIG,
  EventTableConfig,
} from "@/lib/types/events";

export async function GET() {
  try {
    // Try to get existing config
    const setting = await prisma.setting.findUnique({
      where: { key: EVENT_TABLE_CONFIG_KEY },
    });
    
    // Use default if no config exists
    const config = setting
      ? (setting.value as unknown as EventTableConfig)
      : DEFAULT_EVENT_TABLE_CONFIG;
    
    // Filter to only visible columns for public API
    const visibleColumns = config.columns.filter((col) => col.visible);
    
    return NextResponse.json({
      success: true,
      data: {
        columns: visibleColumns,
      },
    });
  } catch (error) {
    console.error("Error fetching event table config:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch table configuration" },
      { status: 500 }
    );
  }
}
