/**
 * Cron API Route: Sync Projects
 * 
 * POST /api/cron/sync-projects
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This endpoint is called by cron (GitHub Actions) to UPDATE existing projects.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * WHAT IT DOES:
 * 1. Finds projects that are "stale" (need refreshing based on tier)
 * 2. Fetches fresh data from GitHub
 * 3. Updates our database
 * 4. Logs the sync operation
 * 
 * CALLED BY:
 * - GitHub Actions (every hour in production)
 * - Manual curl for local testing
 * 
 * SECURITY:
 * - Requires Authorization header with CRON_SECRET
 * - Without this, anyone could spam our API and exhaust rate limits
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRateLimit } from "@/lib/github";
import { getProjectsDueForSync } from "@/lib/services/sync-scheduler";
import { syncProjectWithIssues } from "@/lib/services/github-sync";

// How many projects to sync per cron run
// Keep this reasonable to stay within timeout limits
const BATCH_SIZE = 30;

/**
 * POST /api/cron/sync-projects
 * 
 * Main cron endpoint for updating stale projects
 */
export async function POST(request: Request) {
  const startTime = Date.now();
  
  console.log("\n" + "═".repeat(60));
  console.log("🔄 CRON: Sync Projects Started");
  console.log("═".repeat(60) + "\n");
  
  // ═══════════════════════════════════════════════════════════════════════
  // STEP 1: Verify authorization
  // ═══════════════════════════════════════════════════════════════════════
  
  const authHeader = request.headers.get("authorization");
  const expectedToken = process.env.CRON_SECRET;
  
  // In production, require the secret
  // In development (no secret set), allow any request
  if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
    console.log("❌ Unauthorized request");
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  
  // ═══════════════════════════════════════════════════════════════════════
  // STEP 2: Check rate limits before starting
  // ═══════════════════════════════════════════════════════════════════════
  
  try {
    const rateLimit = await getRateLimit();
    
    if (rateLimit.core.remaining < 100) {
      console.log("⚠️ Not enough API calls remaining");
      return NextResponse.json(
        {
          success: false,
          error: "Rate limit too low",
          rateLimit: {
            remaining: rateLimit.core.remaining,
            resetsAt: rateLimit.core.reset.toISOString(),
          },
        },
        { status: 429 }
      );
    }
    
    console.log(`📊 Rate limit: ${rateLimit.core.remaining}/${rateLimit.core.limit} remaining\n`);
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 3: Find projects due for sync
    // ═══════════════════════════════════════════════════════════════════════
    
    const projectsToSync = await getProjectsDueForSync(BATCH_SIZE);
    
    if (projectsToSync.length === 0) {
      console.log("✅ No projects need syncing right now");
      return NextResponse.json({
        success: true,
        message: "No projects due for sync",
        synced: 0,
      });
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 4: Sync each project
    // ═══════════════════════════════════════════════════════════════════════
    
    let succeeded = 0;
    let failed = 0;
    let issuesSynced = 0;
    const errors: string[] = [];
    
    console.log(`\n🚀 Syncing ${projectsToSync.length} projects...\n`);
    
    for (const project of projectsToSync) {
      try {
        const result = await syncProjectWithIssues(project.fullName);
        
        if (result.project) {
          succeeded++;
          issuesSynced += result.issuesSynced;
        } else {
          failed++;
          errors.push(`Failed: ${project.fullName}`);
        }
      } catch (error) {
        failed++;
        errors.push(`Error on ${project.fullName}: ${error}`);
      }
      
      // Small delay between requests
      await new Promise((r) => setTimeout(r, 100));
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 5: Log the sync operation
    // ═══════════════════════════════════════════════════════════════════════
    
    const duration = Date.now() - startTime;
    const rateLimitAfter = await getRateLimit();
    const apiCallsUsed = rateLimit.core.remaining - rateLimitAfter.core.remaining;
    
    await prisma.syncLog.create({
      data: {
        type: "update",
        status: failed === 0 ? "success" : "partial",
        projectsProcessed: projectsToSync.length,
        projectsSucceeded: succeeded,
        projectsFailed: failed,
        issuesSynced,
        duration,
        apiCallsUsed,
        errors,
      },
    });
    
    console.log("\n" + "═".repeat(60));
    console.log("✅ CRON: Sync Projects Complete");
    console.log(`   Synced: ${succeeded}/${projectsToSync.length}`);
    console.log(`   Issues: ${issuesSynced}`);
    console.log(`   Duration: ${duration}ms`);
    console.log(`   API calls used: ${apiCallsUsed}`);
    console.log("═".repeat(60) + "\n");
    
    return NextResponse.json({
      success: true,
      message: "Sync complete",
      result: {
        processed: projectsToSync.length,
        succeeded,
        failed,
        issuesSynced,
        duration: `${duration}ms`,
        apiCallsUsed,
      },
      rateLimit: {
        remaining: rateLimitAfter.core.remaining,
        limit: rateLimitAfter.core.limit,
      },
    });
    
  } catch (error) {
    console.error("❌ Cron sync failed:", error);
    
    // Log the failure
    await prisma.syncLog.create({
      data: {
        type: "update",
        status: "failed",
        projectsProcessed: 0,
        projectsSucceeded: 0,
        projectsFailed: 0,
        issuesSynced: 0,
        duration: Date.now() - startTime,
        apiCallsUsed: 0,
        errors: [error instanceof Error ? error.message : "Unknown error"],
      },
    });
    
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
 * GET /api/cron/sync-projects
 * 
 * Returns info about this endpoint (for documentation)
 */
export async function GET() {
  // Get recent sync logs
  const recentLogs = await prisma.syncLog.findMany({
    where: { type: "update" },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  
  return NextResponse.json({
    endpoint: "POST /api/cron/sync-projects",
    description: "Updates stale projects based on their sync tier",
    batchSize: BATCH_SIZE,
    
    recentSyncs: recentLogs.map((log) => ({
      status: log.status,
      processed: log.projectsProcessed,
      succeeded: log.projectsSucceeded,
      duration: `${log.duration}ms`,
      at: log.createdAt,
    })),
    
    usage: {
      local: `curl -X POST http://localhost:3000/api/cron/sync-projects`,
      production: `curl -X POST https://your-app.vercel.app/api/cron/sync-projects -H "Authorization: Bearer YOUR_SECRET"`,
    },
  });
}




