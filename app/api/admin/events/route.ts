/**
 * Admin Events API - List & Create
 * 
 * GET  /api/admin/events - List all events with pagination & filters
 * POST /api/admin/events - Create a new event
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/auth";
import { Prisma } from "@prisma/client";

// GET - List all events with pagination and filters
export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const { searchParams } = new URL(request.url);
    
    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;
    
    // Filters
    const search = searchParams.get("search") || "";
    const eventType = searchParams.get("eventType") || "";
    const format = searchParams.get("format") || "";
    const country = searchParams.get("country") || "";
    const continent = searchParams.get("continent") || "";
    const status = searchParams.get("status") || "all";
    const isActive = searchParams.get("isActive");
    const isFeatured = searchParams.get("isFeatured");
    
    // Sorting
    const sortBy = searchParams.get("sortBy") || "startDate";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    
    // Build where clause
    const where: Prisma.EventWhereInput = {};
    
    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { organizerName: { contains: search, mode: "insensitive" } },
      ];
    }
    
    // Type filter
    if (eventType) {
      where.eventType = eventType;
    }
    
    // Format filter
    if (format) {
      where.format = format;
    }
    
    // Location filters
    if (country) {
      where.country = country;
    }
    if (continent) {
      where.continent = continent;
    }
    
    // Status filter (based on dates)
    const now = new Date();
    if (status === "upcoming") {
      where.startDate = { gt: now };
    } else if (status === "ongoing") {
      where.AND = [
        { startDate: { lte: now } },
        { OR: [{ endDate: { gte: now } }, { endDate: null }] },
      ];
    } else if (status === "past") {
      where.OR = [
        { endDate: { lt: now } },
        { AND: [{ endDate: null }, { startDate: { lt: now } }] },
      ];
    }
    
    // Active filter
    if (isActive !== null && isActive !== undefined) {
      where.isActive = isActive === "true";
    }
    
    // Featured filter
    if (isFeatured !== null && isFeatured !== undefined) {
      where.isFeatured = isFeatured === "true";
    }
    
    // Build orderBy
    const orderBy: Prisma.EventOrderByWithRelationInput = {};
    if (sortBy === "name") {
      orderBy.name = sortOrder as Prisma.SortOrder;
    } else if (sortBy === "startDate") {
      orderBy.startDate = sortOrder as Prisma.SortOrder;
    } else if (sortBy === "createdAt") {
      orderBy.createdAt = sortOrder as Prisma.SortOrder;
    } else if (sortBy === "country") {
      orderBy.country = sortOrder as Prisma.SortOrder;
    }
    
    // Execute query
    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true,
          slug: true,
          name: true,
          tagline: true,
          logo: true,
          websiteUrl: true,
          eventType: true,
          topics: true,
          startDate: true,
          endDate: true,
          format: true,
          city: true,
          country: true,
          continent: true,
          pricingType: true,
          priceRange: true,
          organizerName: true,
          isFeatured: true,
          isActive: true,
          createdAt: true,
        },
      }),
      prisma.event.count({ where }),
    ]);
    
    return NextResponse.json({
      success: true,
      data: events,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

// POST - Create a new event
export async function POST(request: NextRequest) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;

  try {
    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.slug) {
      return NextResponse.json(
        { success: false, error: "Name and slug are required" },
        { status: 400 }
      );
    }
    
    // Check if slug already exists
    const existingEvent = await prisma.event.findUnique({
      where: { slug: body.slug },
    });
    
    if (existingEvent) {
      return NextResponse.json(
        { success: false, error: "An event with this slug already exists" },
        { status: 400 }
      );
    }
    
    // Parse dates if provided
    const parseDate = (dateStr: string | null | undefined) => {
      if (!dateStr) return null;
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? null : date;
    };
    
    // Create the event
    const event = await prisma.event.create({
      data: {
        slug: body.slug,
        name: body.name,
        tagline: body.tagline || null,
        description: body.description || null,
        logo: body.logo || null,
        bannerImage: body.bannerImage || null,
        websiteUrl: body.websiteUrl || null,
        eventType: body.eventType || null,
        topics: body.topics || [],
        audienceLevel: body.audienceLevel || null,
        startDate: parseDate(body.startDate),
        endDate: parseDate(body.endDate),
        timezone: body.timezone || null,
        cfpDeadline: parseDate(body.cfpDeadline),
        cfpUrl: body.cfpUrl || null,
        registrationDeadline: parseDate(body.registrationDeadline),
        earlyBirdDeadline: parseDate(body.earlyBirdDeadline),
        format: body.format || null,
        venue: body.venue || null,
        city: body.city || null,
        country: body.country || null,
        continent: body.continent || null,
        virtualPlatform: body.virtualPlatform || null,
        registrationUrl: body.registrationUrl || null,
        pricingType: body.pricingType || null,
        priceRange: body.priceRange || null,
        organizerName: body.organizerName || null,
        organizerLogo: body.organizerLogo || null,
        organizerUrl: body.organizerUrl || null,
        isFeatured: body.isFeatured ?? false,
        isActive: body.isActive ?? true,
      },
    });
    
    return NextResponse.json({
      success: true,
      data: event,
      message: "Event created successfully",
    });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create event" },
      { status: 500 }
    );
  }
}
