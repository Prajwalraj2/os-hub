/**
 * Program Categories API - Get all categories with counts
 * ========================================================
 * 
 * GET /api/programs/categories
 * 
 * Returns all program categories with:
 * - Category name
 * - Program count
 * - Sample programs
 */

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Category metadata for display
const categoryMeta: Record<string, { label: string; emoji: string; description: string }> = {
  student: {
    label: 'Student Programs',
    emoji: '🎓',
    description: 'Programs specifically designed for students and recent graduates',
  },
  seasonal: {
    label: 'Seasonal Events',
    emoji: '🎃',
    description: 'Time-limited events and challenges throughout the year',
  },
  company: {
    label: 'Company Sponsored',
    emoji: '💼',
    description: 'Programs sponsored by tech companies',
  },
  community: {
    label: 'Community Programs',
    emoji: '🌍',
    description: 'Programs run by open source communities and foundations',
  },
  mentorship: {
    label: 'Mentorship Programs',
    emoji: '👨‍🏫',
    description: 'Long-term mentorship opportunities with experienced developers',
  },
};

export async function GET() {
  try {
    // ═══════════════════════════════════════════════════════════════
    // FETCH CATEGORIES WITH COUNTS
    // ═══════════════════════════════════════════════════════════════
    
    const categoryCounts = await prisma.program.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: { id: true },
    });
    
    // ═══════════════════════════════════════════════════════════════
    // FETCH SAMPLE PROGRAMS FOR EACH CATEGORY
    // ═══════════════════════════════════════════════════════════════
    
    const categoriesWithSamples = await Promise.all(
      categoryCounts.map(async (cat) => {
        const samplePrograms = await prisma.program.findMany({
          where: {
            isActive: true,
            category: cat.category,
          },
          orderBy: { displayOrder: 'asc' },
          take: 3,
          select: {
            slug: true,
            name: true,
            shortName: true,
            logo: true,
          },
        });
        
        const meta = categoryMeta[cat.category] || {
          label: cat.category,
          emoji: '📋',
          description: '',
        };
        
        return {
          category: cat.category,
          ...meta,
          count: cat._count.id,
          samplePrograms,
        };
      })
    );
    
    // Sort by count (most programs first)
    categoriesWithSamples.sort((a, b) => b.count - a.count);
    
    // ═══════════════════════════════════════════════════════════════
    // RETURN RESPONSE
    // ═══════════════════════════════════════════════════════════════
    
    return NextResponse.json({
      success: true,
      data: categoriesWithSamples,
    });
    
  } catch (error) {
    console.error('Error fetching program categories:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch program categories' },
      { status: 500 }
    );
  }
}


