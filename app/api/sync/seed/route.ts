/**
 * API Route: Sync Seed Repositories
 * 
 * POST /api/sync/seed
 * 
 * Syncs a predefined list of popular open source repositories
 * to populate the database for initial testing/development.
 * 
 * This fetches ~30 popular repos like:
 * - facebook/react
 * - vercel/next.js
 * - microsoft/vscode
 * - etc.
 * 
 * WARNING: This makes many API calls! Don't spam it.
 * Takes about 30-60 seconds to complete.
 */

import { NextResponse } from "next/server";
import { syncSeedRepositories, getSyncStats } from "@/lib/services/github-sync";
import { getRateLimit } from "@/lib/github";

export async function POST() {
  console.log("\n" + "=".repeat(60));
  console.log("🚀 STARTING SEED SYNC");
  console.log("=".repeat(60) + "\n");
  
  try {
    // Check rate limit before starting
    const rateLimit = await getRateLimit();
    
    if (rateLimit.core.remaining < 100) {
      return NextResponse.json(
        {
          success: false,
          error: "Not enough API calls remaining",
          rateLimit: {
            remaining: rateLimit.core.remaining,
            resetsAt: rateLimit.core.reset.toISOString(),
          },
        },
        { status: 429 }
      );
    }
    
    // Run the sync
    const result = await syncSeedRepositories();
    
    // Get updated stats
    const stats = await getSyncStats();
    
    // Get remaining rate limit
    const rateLimitAfter = await getRateLimit();
    
    console.log("\n" + "=".repeat(60));
    console.log("✅ SEED SYNC COMPLETE");
    console.log("=".repeat(60) + "\n");
    
    return NextResponse.json({
      success: result.success,
      message: result.success
        ? "Seed repositories synced successfully! 🌱"
        : "Sync completed with some errors",
      
      // Sync results
      result: {
        synced: result.synced,
        created: result.created,
        updated: result.updated,
        failed: result.failed,
        duration: `${result.duration}ms`,
        errors: result.errors,
      },
      
      // Database stats
      database: {
        totalProjects: stats.totalProjects,
        withGoodFirstIssues: stats.projectsWithGoodFirstIssues,
      },
      
      // Rate limit after sync
      rateLimit: {
        used: rateLimit.core.remaining - rateLimitAfter.core.remaining,
        remaining: rateLimitAfter.core.remaining,
        limit: rateLimitAfter.core.limit,
      },
    });
    
  } catch (error) {
    console.error("Seed sync error:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Sync failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/sync/seed
 * 
 * Returns info about what this endpoint does (for documentation)
 */
export async function GET() {
  const stats = await getSyncStats();
  
  return NextResponse.json({
    endpoint: "POST /api/sync/seed",
    description: "Syncs ~30 popular open source repositories to the database",
    warning: "Makes many API calls - don't spam!",
    estimatedTime: "30-60 seconds",
    
    currentStats: {
      totalProjects: stats.totalProjects,
      withGoodFirstIssues: stats.projectsWithGoodFirstIssues,
      lastSynced: stats.lastSyncedAt?.toISOString() || "Never",
    },
    
    usage: {
      curl: 'curl -X POST http://localhost:3001/api/sync/seed',
    },
  });
}



