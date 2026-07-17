/**
 * Admin Events Settings API - Table Column Configuration
 * 
 * GET  /api/admin/events/settings - Get current table config
 * PUT  /api/admin/events/settings - Update table config
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";
import {
  EVENT_TABLE_CONFIG_KEY,
  DEFAULT_EVENT_TABLE_CONFIG,
  EventTableConfig,
} from "@/lib/types/events";

// GET - Get current table configuration
export async function GET() {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    // Try to get existing config
    const setting = await prisma.setting.findUnique({
      where: { key: EVENT_TABLE_CONFIG_KEY },
    });
    
    // If no config exists, return default
    if (!setting) {
      return NextResponse.json({
        success: true,
        data: DEFAULT_EVENT_TABLE_CONFIG,
      });
    }
    
    return NextResponse.json({
      success: true,
      data: setting.value as unknown as EventTableConfig,
    });
  } catch (error) {
    console.error("Error fetching event table config:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch table configuration" },
      { status: 500 }
    );
  }
}

// PUT - Update table configuration
export async function PUT(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    
    // Validate the config structure
    if (!body.columns || !Array.isArray(body.columns)) {
      return NextResponse.json(
        { success: false, error: "Invalid configuration: columns array is required" },
        { status: 400 }
      );
    }
    
    // Validate each column
    for (const column of body.columns) {
      if (!column.field || !column.label || typeof column.visible !== "boolean") {
        return NextResponse.json(
          { success: false, error: "Invalid column configuration" },
          { status: 400 }
        );
      }
    }
    
    // Upsert the setting
    const setting = await prisma.setting.upsert({
      where: { key: EVENT_TABLE_CONFIG_KEY },
      update: {
        value: body,
      },
      create: {
        key: EVENT_TABLE_CONFIG_KEY,
        value: body,
      },
    });
    
    return NextResponse.json({
      success: true,
      data: setting.value as unknown as EventTableConfig,
      message: "Table configuration updated successfully",
    });
  } catch (error) {
    console.error("Error updating event table config:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update table configuration" },
      { status: 500 }
    );
  }
}
