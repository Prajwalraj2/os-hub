/**
 * Featured Programs API - Get programs for homepage
 * ==================================================
 * 
 * GET /api/programs/featured
 * 
 * Returns featured programs grouped by:
 * - Currently open for applications
 * - Upcoming programs
 * - Featured programs
 */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const now = new Date();
    
    // ═══════════════════════════════════════════════════════════════
    // FETCH DIFFERENT PROGRAM GROUPS
    // ═══════════════════════════════════════════════════════════════
    
    // 1. Programs currently open for applications
    const openPrograms = await prisma.program.findMany({
      where: {
        isActive: true,
        status: 'open',
      },
      orderBy: [
        { applicationCloseDate: 'asc' }, // Soonest deadline first
        { displayOrder: 'asc' },
      ],
      take: 5,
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
        status: true,
        applicationCloseDate: true,
        isPaid: true,
        stipendMin: true,
        stipendMax: true,
        stipendCurrency: true,
        experienceLevel: true,
        isStudentOnly: true,
        providesMentorship: true,
        providesSwag: true,
        durationWeeks: true,
        isRemote: true,
        tags: true,
      },
    });
    
    // 2. Programs upcoming (applications not yet open)
    const upcomingPrograms = await prisma.program.findMany({
      where: {
        isActive: true,
        status: 'upcoming',
      },
      orderBy: [
        { applicationOpenDate: 'asc' },
        { displayOrder: 'asc' },
      ],
      take: 5,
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
        category: true,
        status: true,
        applicationOpenDate: true,
        typicalMonths: true,
        isPaid: true,
        stipendMin: true,
        stipendMax: true,
        stipendCurrency: true,
        experienceLevel: true,
        isStudentOnly: true,
        tags: true,
      },
    });
    
    // 3. Featured programs (for discovery)
    const featuredPrograms = await prisma.program.findMany({
      where: {
        isActive: true,
        isFeatured: true,
      },
      orderBy: {
        displayOrder: 'asc',
      },
      take: 8,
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
        status: true,
        isPaid: true,
        stipendMin: true,
        stipendMax: true,
        stipendCurrency: true,
        experienceLevel: true,
        providesMentorship: true,
        providesSwag: true,
        tags: true,
        featuredLanguages: true,
      },
    });
    
    // 4. Programs by category (for quick filtering)
    const programsByCategory = await prisma.program.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { id: true },
    });
    
    // 5. Quick stats
    const stats = {
      totalPrograms: await prisma.program.count({ where: { isActive: true } }),
      openNow: openPrograms.length,
      paidPrograms: await prisma.program.count({ where: { isActive: true, isPaid: true } }),
      beginnerFriendly: await prisma.program.count({ 
        where: { isActive: true, experienceLevel: 'beginner' } 
      }),
    };
    
    // ═══════════════════════════════════════════════════════════════
    // RETURN RESPONSE
    // ═══════════════════════════════════════════════════════════════
    
    return NextResponse.json({
      success: true,
      data: {
        openPrograms,
        upcomingPrograms,
        featuredPrograms,
        categories: programsByCategory.map((c) => ({
          category: c.category,
          count: c._count.id,
        })),
        stats,
      },
    });
    
  } catch (error) {
    console.error('Error fetching featured programs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch featured programs' },
      { status: 500 }
    );
  }
}


