/**
 * Programs API - List all open source programs
 * =============================================
 * 
 * GET /api/programs
 * 
 * Query Parameters:
 * - category: Filter by category (student, seasonal, company, community, mentorship)
 * - status: Filter by status (open, closed, upcoming)
 * - isPaid: Filter by paid programs (true/false)
 * - experienceLevel: Filter by experience (beginner, intermediate, advanced, any)
 * - featured: Only return featured programs (true)
 * - search: Search by name or description
 * - page: Page number (default: 1)
 * - limit: Items per page (default: 20, max: 50)
 * - sortBy: Sort field (name, displayOrder, applicationCloseDate)
 * - sortOrder: Sort direction (asc, desc)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // ═══════════════════════════════════════════════════════════════
    // PARSE QUERY PARAMETERS
    // ═══════════════════════════════════════════════════════════════
    
    const category = searchParams.get('category');
    const status = searchParams.get('status');
    const isPaid = searchParams.get('isPaid');
    const experienceLevel = searchParams.get('experienceLevel');
    const featured = searchParams.get('featured');
    const search = searchParams.get('search');
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '20')));
    const sortBy = searchParams.get('sortBy') || 'displayOrder';
    const sortOrder = searchParams.get('sortOrder') || 'asc';
    
    // ═══════════════════════════════════════════════════════════════
    // BUILD WHERE CLAUSE
    // ═══════════════════════════════════════════════════════════════
    
    const where: Prisma.ProgramWhereInput = {
      // Only show active programs by default
      isActive: true,
    };
    
    // Filter by category
    if (category) {
      where.category = category;
    }
    
    // Filter by status
    if (status) {
      where.status = status;
    }
    
    // Filter by paid/unpaid
    if (isPaid !== null && isPaid !== undefined) {
      where.isPaid = isPaid === 'true';
    }
    
    // Filter by experience level
    if (experienceLevel) {
      where.experienceLevel = experienceLevel;
    }
    
    // Filter featured only
    if (featured === 'true') {
      where.isFeatured = true;
    }
    
    // Search by name, shortName, tagline, or description
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { shortName: { contains: search, mode: 'insensitive' } },
        { tagline: { contains: search, mode: 'insensitive' } },
        { organizationName: { contains: search, mode: 'insensitive' } },
      ];
    }
    
    // ═══════════════════════════════════════════════════════════════
    // BUILD ORDER BY CLAUSE
    // ═══════════════════════════════════════════════════════════════
    
    const validSortFields = ['name', 'displayOrder', 'applicationCloseDate', 'createdAt', 'yearStarted'];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'displayOrder';
    const orderByDirection = sortOrder === 'desc' ? 'desc' : 'asc';
    
    const orderBy: Prisma.ProgramOrderByWithRelationInput = {
      [orderByField]: orderByDirection,
    };
    
    // ═══════════════════════════════════════════════════════════════
    // EXECUTE QUERIES
    // ═══════════════════════════════════════════════════════════════
    
    // Get total count for pagination
    const totalCount = await prisma.program.count({ where });
    
    // Get programs with pagination
    const programs = await prisma.program.findMany({
      where,
      orderBy,
      skip: (page - 1) * limit,
      take: limit,
      // Select only the fields needed for list view (not full description)
      select: {
        id: true,
        slug: true,
        name: true,
        shortName: true,
        tagline: true,
        organizationName: true,
        logo: true,
        primaryColor: true,
        website: true,
        applyUrl: true,
        category: true,
        programType: true,
        tags: true,
        frequency: true,
        typicalMonths: true,
        status: true,
        applicationOpenDate: true,
        applicationCloseDate: true,
        programStartDate: true,
        programEndDate: true,
        currentYear: true,
        isPaid: true,
        stipendMin: true,
        stipendMax: true,
        stipendCurrency: true,
        experienceLevel: true,
        isStudentOnly: true,
        providesMentorship: true,
        providesSwag: true,
        providesCertificate: true,
        durationWeeks: true,
        isRemote: true,
        isFeatured: true,
        displayOrder: true,
        featuredLanguages: true,
        featuredDomains: true,
      },
    });
    
    // ═══════════════════════════════════════════════════════════════
    // RETURN RESPONSE
    // ═══════════════════════════════════════════════════════════════
    
    const totalPages = Math.ceil(totalCount / limit);
    
    return NextResponse.json({
      success: true,
      data: programs,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      filters: {
        category,
        status,
        isPaid: isPaid === 'true' ? true : isPaid === 'false' ? false : null,
        experienceLevel,
        featured: featured === 'true',
        search,
      },
    });
    
  } catch (error) {
    console.error('Error fetching programs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch programs' },
      { status: 500 }
    );
  }
}


