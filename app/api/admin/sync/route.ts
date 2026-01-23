/**
 * Admin API: Sync Management
 * 
 * GET  /api/admin/sync - Get sync status and logs
 * POST /api/admin/sync - Trigger manual sync
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * Admin sync management for projects and user data.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * Requires: Admin authentication
 * 
 * GET Query Parameters:
 * - type: "projects" | "users" | "all" (default: "all")
 * 
 * POST Body:
 * - type: "projects" | "users" (required)
 * - tier: "hot" | "warm" | "cold" | "all" (for projects, default: "all")
 * - limit: Number of items to sync (default: 10, max: 100)
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin/auth";
import { prisma } from "@/lib/prisma";

// ═══════════════════════════════════════════════════════════════════════════
// GET - Get Sync Status
// ═══════════════════════════════════════════════════════════════════════════

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "all";
    
    const response: Record<string, unknown> = { success: true };
    
    // Project sync stats
    if (type === "all" || type === "projects") {
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const [
        totalProjects,
        neverSynced,
        syncedToday,
        syncedYesterday,
        syncedThisWeek,
        staleProjects,
        
        // Tier distribution
        hotTier,
        warmTier,
        coldTier,
        frozenTier,
        
        // Recent syncs
        recentlySynced,
        oldestSynced,
      ] = await Promise.all([
        prisma.project.count(),
        prisma.project.count({ where: { lastSyncedAt: null } }),
        prisma.project.count({ where: { lastSyncedAt: { gte: today } } }),
        prisma.project.count({ where: { lastSyncedAt: { gte: yesterday, lt: today } } }),
        prisma.project.count({ where: { lastSyncedAt: { gte: weekAgo } } }),
        prisma.project.count({ 
          where: { 
            lastSyncedAt: { lt: weekAgo },
            isArchived: false,
          } 
        }),
        
        // Tier counts
        prisma.project.count({ where: { syncTier: "hot" } }),
        prisma.project.count({ where: { syncTier: "warm" } }),
        prisma.project.count({ where: { syncTier: "cold" } }),
        prisma.project.count({ where: { syncTier: "frozen" } }),
        
        // 5 most recently synced
        prisma.project.findMany({
          where: { lastSyncedAt: { not: null } },
          orderBy: { lastSyncedAt: "desc" },
          take: 5,
          select: {
            id: true,
            fullName: true,
            lastSyncedAt: true,
            syncTier: true,
          },
        }),
        
        // 5 oldest synced (needing sync)
        prisma.project.findMany({
          where: { 
            isArchived: false,
            OR: [
              { lastSyncedAt: null },
              { lastSyncedAt: { lt: weekAgo } },
            ],
          },
          orderBy: { lastSyncedAt: { sort: "asc", nulls: "first" } },
          take: 5,
          select: {
            id: true,
            fullName: true,
            lastSyncedAt: true,
            syncTier: true,
          },
        }),
      ]);
      
      response.projects = {
        total: totalProjects,
        syncStatus: {
          neverSynced,
          syncedToday,
          syncedYesterday,
          syncedThisWeek,
          staleProjects,
        },
        tierDistribution: {
          hot: hotTier,
          warm: warmTier,
          cold: coldTier,
          frozen: frozenTier,
        },
        recentlySynced,
        needingSync: oldestSynced,
      };
    }
    
    // User sync stats
    if (type === "all" || type === "users") {
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const [
        totalUsers,
        neverSynced,
        syncedToday,
        syncedThisWeek,
        
        recentlySynced,
        needingSync,
      ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { lastGithubSync: null } }),
        prisma.user.count({ where: { lastGithubSync: { gte: today } } }),
        prisma.user.count({ where: { lastGithubSync: { gte: weekAgo } } }),
        
        // Recently synced users
        prisma.user.findMany({
          where: { lastGithubSync: { not: null } },
          orderBy: { lastGithubSync: "desc" },
          take: 5,
          select: {
            id: true,
            name: true,
            githubUsername: true,
            lastGithubSync: true,
          },
        }),
        
        // Users needing sync
        prisma.user.findMany({
          where: {
            OR: [
              { lastGithubSync: null },
              { lastGithubSync: { lt: weekAgo } },
            ],
          },
          orderBy: { lastGithubSync: { sort: "asc", nulls: "first" } },
          take: 5,
          select: {
            id: true,
            name: true,
            githubUsername: true,
            lastGithubSync: true,
          },
        }),
      ]);
      
      response.users = {
        total: totalUsers,
        syncStatus: {
          neverSynced,
          syncedToday,
          syncedThisWeek,
        },
        recentlySynced,
        needingSync,
      };
    }
    
    return NextResponse.json(response);
    
  } catch (error) {
    console.error("Failed to fetch sync status:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch sync status" },
      { status: 500 }
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// POST - Trigger Manual Sync
// ═══════════════════════════════════════════════════════════════════════════

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin.success) return admin.error;
  
  try {
    const body = await request.json();
    const { type, tier, limit: requestedLimit } = body;
    
    if (!type || !["projects", "users"].includes(type)) {
      return NextResponse.json(
        { success: false, error: "type is required and must be 'projects' or 'users'" },
        { status: 400 }
      );
    }
    
    const limit = Math.min(parseInt(requestedLimit) || 10, 100);
    
    if (type === "projects") {
      // Get projects to sync
      const where: Record<string, unknown> = {
        isArchived: false,
      };
      
      if (tier && tier !== "all") {
        where.syncTier = tier;
      }
      
      // Get oldest synced projects (or never synced)
      const projects = await prisma.project.findMany({
        where,
        orderBy: { lastSyncedAt: { sort: "asc", nulls: "first" } },
        take: limit,
        select: {
          id: true,
          fullName: true,
          owner: true,
          name: true,
          lastSyncedAt: true,
        },
      });
      
      if (projects.length === 0) {
        return NextResponse.json({
          success: true,
          message: "No projects to sync",
          synced: [],
        });
      }
      
      // Sync projects (simplified - just updates lastSyncedAt for demo)
      // In production, you'd call the actual sync service
      const results: Array<{
        id: string;
        fullName: string;
        status: string;
        error?: string;
      }> = [];
      
      const githubToken = process.env.GITHUB_TOKEN;
      const headers: HeadersInit = {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "OpenSource-Hub",
      };
      if (githubToken) {
        headers.Authorization = `Bearer ${githubToken}`;
      }
      
      // Sync each project
      for (const project of projects) {
        try {
          const response = await fetch(
            `https://api.github.com/repos/${project.owner}/${project.name}`,
            { headers }
          );
          
          if (!response.ok) {
            if (response.status === 404) {
              await prisma.project.update({
                where: { id: project.id },
                data: { isArchived: true },
              });
              results.push({ 
                id: project.id, 
                fullName: project.fullName, 
                status: "archived",
                error: "Repository not found",
              });
            } else {
              results.push({ 
                id: project.id, 
                fullName: project.fullName, 
                status: "error",
                error: `GitHub API error: ${response.status}`,
              });
            }
            continue;
          }
          
          const data = await response.json();
          
          await prisma.project.update({
            where: { id: project.id },
            data: {
              stars: data.stargazers_count,
              forks: data.forks_count,
              openIssues: data.open_issues_count,
              watchers: data.watchers_count,
              language: data.language,
              topics: data.topics || [],
              isArchived: data.archived,
              githubPushedAt: new Date(data.pushed_at),
              lastSyncedAt: new Date(),
            },
          });
          
          results.push({ 
            id: project.id, 
            fullName: project.fullName, 
            status: "synced",
          });
          
        } catch (err) {
          results.push({ 
            id: project.id, 
            fullName: project.fullName, 
            status: "error",
            error: err instanceof Error ? err.message : "Unknown error",
          });
        }
      }
      
      const synced = results.filter((r) => r.status === "synced").length;
      const errors = results.filter((r) => r.status === "error").length;
      
      return NextResponse.json({
        success: true,
        message: `Synced ${synced} projects, ${errors} errors`,
        summary: {
          total: projects.length,
          synced,
          errors,
          archived: results.filter((r) => r.status === "archived").length,
        },
        results,
      });
    }
    
    if (type === "users") {
      // Get users to sync
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      const users = await prisma.user.findMany({
        where: {
          githubUsername: { not: null },
          OR: [
            { lastGithubSync: null },
            { lastGithubSync: { lt: weekAgo } },
          ],
        },
        orderBy: { lastGithubSync: { sort: "asc", nulls: "first" } },
        take: limit,
        select: {
          id: true,
          name: true,
          githubUsername: true,
          lastGithubSync: true,
        },
      });
      
      if (users.length === 0) {
        return NextResponse.json({
          success: true,
          message: "No users to sync",
          synced: [],
        });
      }
      
      // For now, just mark as synced (in production, call user sync service)
      const results: Array<{
        id: string;
        username: string | null;
        status: string;
        error?: string;
      }> = [];
      
      const githubToken = process.env.GITHUB_TOKEN;
      const headers: HeadersInit = {
        Accept: "application/vnd.github.v3+json",
        "User-Agent": "OpenSource-Hub",
      };
      if (githubToken) {
        headers.Authorization = `Bearer ${githubToken}`;
      }
      
      for (const user of users) {
        if (!user.githubUsername) {
          results.push({
            id: user.id,
            username: null,
            status: "skipped",
            error: "No GitHub username",
          });
          continue;
        }
        
        try {
          const response = await fetch(
            `https://api.github.com/users/${user.githubUsername}`,
            { headers }
          );
          
          if (!response.ok) {
            results.push({
              id: user.id,
              username: user.githubUsername,
              status: "error",
              error: `GitHub API error: ${response.status}`,
            });
            continue;
          }
          
          const data = await response.json();
          
          await prisma.user.update({
            where: { id: user.id },
            data: {
              githubBio: data.bio,
              githubLocation: data.location,
              githubCompany: data.company,
              githubWebsite: data.blog,
              githubTwitter: data.twitter_username,
              githubFollowers: data.followers,
              githubFollowing: data.following,
              githubPublicRepos: data.public_repos,
              lastGithubSync: new Date(),
            },
          });
          
          results.push({
            id: user.id,
            username: user.githubUsername,
            status: "synced",
          });
          
        } catch (err) {
          results.push({
            id: user.id,
            username: user.githubUsername,
            status: "error",
            error: err instanceof Error ? err.message : "Unknown error",
          });
        }
      }
      
      const synced = results.filter((r) => r.status === "synced").length;
      const errors = results.filter((r) => r.status === "error").length;
      
      return NextResponse.json({
        success: true,
        message: `Synced ${synced} users, ${errors} errors`,
        summary: {
          total: users.length,
          synced,
          errors,
          skipped: results.filter((r) => r.status === "skipped").length,
        },
        results,
      });
    }
    
    return NextResponse.json(
      { success: false, error: "Invalid type" },
      { status: 400 }
    );
    
  } catch (error) {
    console.error("Failed to trigger sync:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to trigger sync",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}


