/**
 * Admin Events API - Single Event Operations
 * 
 * GET    /api/admin/events/[id] - Get event details
 * PUT    /api/admin/events/[id] - Update event
 * DELETE /api/admin/events/[id] - Delete event
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";

// GET - Get single event by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await params;
    
    const event = await prisma.event.findUnique({
      where: { id },
    });
    
    if (!event) {
      return NextResponse.json(
        { success: false, error: "Event not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: event,
    });
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch event" },
      { status: 500 }
    );
  }
}

// PUT - Update event
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await params;
    const body = await request.json();
    
    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id },
    });
    
    if (!existingEvent) {
      return NextResponse.json(
        { success: false, error: "Event not found" },
        { status: 404 }
      );
    }
    
    // If slug is being changed, check for conflicts
    if (body.slug && body.slug !== existingEvent.slug) {
      const slugConflict = await prisma.event.findUnique({
        where: { slug: body.slug },
      });
      
      if (slugConflict) {
        return NextResponse.json(
          { success: false, error: "An event with this slug already exists" },
          { status: 400 }
        );
      }
    }
    
    // Parse dates if provided
    const parseDate = (dateStr: string | null | undefined) => {
      if (dateStr === undefined) return undefined;
      if (dateStr === null || dateStr === "") return null;
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? null : date;
    };
    
    // Build update data (only include fields that are provided)
    const updateData: Record<string, unknown> = {};
    
    // String fields
    const stringFields = [
      "slug", "name", "tagline", "description", "logo", "bannerImage",
      "websiteUrl", "eventType", "audienceLevel", "timezone", "cfpUrl",
      "format", "venue", "city", "country", "continent", "virtualPlatform",
      "registrationUrl", "pricingType", "priceRange", "organizerName",
      "organizerLogo", "organizerUrl",
    ];
    
    for (const field of stringFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field] || null;
      }
    }
    
    // Array fields
    if (body.topics !== undefined) {
      updateData.topics = body.topics || [];
    }
    
    // Date fields
    const dateFields = [
      "startDate", "endDate", "cfpDeadline", "registrationDeadline", "earlyBirdDeadline",
    ];
    
    for (const field of dateFields) {
      if (body[field] !== undefined) {
        updateData[field] = parseDate(body[field]);
      }
    }
    
    // Boolean fields
    if (body.isFeatured !== undefined) {
      updateData.isFeatured = body.isFeatured;
    }
    if (body.isActive !== undefined) {
      updateData.isActive = body.isActive;
    }
    
    // Update the event
    const event = await prisma.event.update({
      where: { id },
      data: updateData,
    });
    
    return NextResponse.json({
      success: true,
      data: event,
      message: "Event updated successfully",
    });
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update event" },
      { status: 500 }
    );
  }
}

// DELETE - Delete event
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { id } = await params;
    
    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { id },
    });
    
    if (!existingEvent) {
      return NextResponse.json(
        { success: false, error: "Event not found" },
        { status: 404 }
      );
    }
    
    // Delete the event
    await prisma.event.delete({
      where: { id },
    });
    
    return NextResponse.json({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete event" },
      { status: 500 }
    );
  }
}
