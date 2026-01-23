/**
 * Single Program API - Get program by slug
 * =========================================
 * 
 * GET /api/programs/[slug]
 * 
 * Returns full program details including:
 * - All program information
 * - Related projects (if any linked via ProgramProject)
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    
    // ═══════════════════════════════════════════════════════════════
    // FETCH PROGRAM WITH ALL DETAILS
    // ═══════════════════════════════════════════════════════════════
    
    const program = await prisma.program.findUnique({
      where: { slug },
      include: {
        // Include related projects if any are linked
        programProjects: {
          include: {
            project: {
              select: {
                id: true,
                fullName: true,
                name: true,
                owner: true,
                description: true,
                avatarUrl: true,
                stars: true,
                language: true,
                topics: true,
                healthGrade: true,
                goodFirstIssueCount: true,
              },
            },
          },
          orderBy: {
            year: 'desc',
          },
          take: 20, // Limit to 20 related projects
        },
      },
    });
    
    if (!program) {
      return NextResponse.json(
        { success: false, error: 'Program not found' },
        { status: 404 }
      );
    }
    
    // ═══════════════════════════════════════════════════════════════
    // FORMAT RELATED PROJECTS
    // ═══════════════════════════════════════════════════════════════
    
    const relatedProjects = program.programProjects.map((pp) => ({
      ...pp.project,
      participationYear: pp.year,
      projectsOffered: pp.projectsOffered,
      programPageUrl: pp.projectUrl,
    }));
    
    // Remove programProjects from response and add formatted relatedProjects
    const { programProjects, ...programData } = program;
    
    // ═══════════════════════════════════════════════════════════════
    // RETURN RESPONSE
    // ═══════════════════════════════════════════════════════════════
    
    return NextResponse.json({
      success: true,
      data: {
        ...programData,
        relatedProjects,
        relatedProjectsCount: relatedProjects.length,
      },
    });
    
  } catch (error) {
    console.error('Error fetching program:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch program' },
      { status: 500 }
    );
  }
}


