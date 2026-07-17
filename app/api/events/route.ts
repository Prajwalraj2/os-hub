/**
 * Public Events API - List Events
 * 
 * GET /api/events - List all active events with pagination & filters
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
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
    const topic = searchParams.get("topic") || "";
    const pricingType = searchParams.get("pricingType") || "";
    const status = searchParams.get("status") || "all";
    
    // Sorting
    const sortBy = searchParams.get("sortBy") || "startDate";
    const sortOrder = searchParams.get("sortOrder") || "asc";
    
    // Build where clause - only active events
    const where: Prisma.EventWhereInput = {
      isActive: true,
    };
    
    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { country: { contains: search, mode: "insensitive" } },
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
    
    // Topic filter
    if (topic) {
      where.topics = { has: topic };
    }
    
    // Pricing filter
    if (pricingType) {
      where.pricingType = pricingType;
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
    
    // Build orderBy
    const orderBy: Prisma.EventOrderByWithRelationInput = {};
    if (sortBy === "name") {
      orderBy.name = sortOrder as Prisma.SortOrder;
    } else if (sortBy === "startDate") {
      orderBy.startDate = sortOrder as Prisma.SortOrder;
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
          description: true,
          logo: true,
          websiteUrl: true,
          eventType: true,
          topics: true,
          audienceLevel: true,
          startDate: true,
          endDate: true,
          format: true,
          venue: true,
          city: true,
          country: true,
          continent: true,
          pricingType: true,
          priceRange: true,
          organizerName: true,
          cfpDeadline: true,
          cfpUrl: true,
          registrationDeadline: true,
          registrationUrl: true,
          isFeatured: true,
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
