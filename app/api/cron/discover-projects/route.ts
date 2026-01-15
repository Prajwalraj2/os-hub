/**
 * Cron API Route: Discover Projects
 * 
 * POST /api/cron/discover-projects
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This endpoint is called by cron (GitHub Actions) to find NEW projects.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * WHAT IT DOES:
 * 1. Searches GitHub for quality projects we don't have yet
 * 2. Filters by language, stars, activity
 * 3. Adds new projects to our database
 * 4. Logs the discovery operation
 * 
 * CALLED BY:
 * - GitHub Actions (once per day, at midnight)
 * - Manual curl for local testing
 * 
 * DISCOVERY STRATEGIES:
 * - Search by language (TypeScript, Python, Go, etc.)
 * - Search for repos with good first issues
 * - Search for recently active repos
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { github, getRateLimit } from "@/lib/github";
import { syncProjectWithIssues } from "@/lib/services/github-sync";

// Languages to search for new projects
// Rotate through these to ensure coverage
const DISCOVERY_LANGUAGES = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Go",
  "Rust",
  "Java",
  "C#",
  "PHP",
  "Ruby",
  "Swift",
  "Kotlin",
];

// How many new projects to discover per run
const DISCOVERY_LIMIT = 20;

/**
 * POST /api/cron/discover-projects
 * 
 * Main cron endpoint for finding new projects
 */
export async function POST(request: Request) {
  const startTime = Date.now();
  
  console.log("\n" + "═".repeat(60));
  console.log("🔍 CRON: Discover Projects Started");
  console.log("═".repeat(60) + "\n");
  
  // ═══════════════════════════════════════════════════════════════════════
  // STEP 1: Verify authorization
  // ═══════════════════════════════════════════════════════════════════════
  
  const authHeader = request.headers.get("authorization");
  const expectedToken = process.env.CRON_SECRET;
  
  if (expectedToken && authHeader !== `Bearer ${expectedToken}`) {
    console.log("❌ Unauthorized request");
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
  
  // ═══════════════════════════════════════════════════════════════════════
  // STEP 2: Check rate limits
  // ═══════════════════════════════════════════════════════════════════════
  
  try {
    const rateLimit = await getRateLimit();
    
    if (rateLimit.core.remaining < 200) {
      console.log("⚠️ Not enough API calls remaining for discovery");
      return NextResponse.json(
        {
          success: false,
          error: "Rate limit too low for discovery",
          rateLimit: {
            remaining: rateLimit.core.remaining,
            resetsAt: rateLimit.core.reset.toISOString(),
          },
        },
        { status: 429 }
      );
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 3: Get existing project full names (to avoid duplicates)
    // ═══════════════════════════════════════════════════════════════════════
    
    const existingProjects = await prisma.project.findMany({
      select: { fullName: true },
    });
    const existingSet = new Set(existingProjects.map((p) => p.fullName));
    
    console.log(`📊 Current database has ${existingSet.size} projects\n`);
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 4: Search for new projects
    // ═══════════════════════════════════════════════════════════════════════
    
    // Pick a random language to search (rotate through languages)
    const today = new Date();
    const languageIndex = today.getDate() % DISCOVERY_LANGUAGES.length;
    const targetLanguage = DISCOVERY_LANGUAGES[languageIndex];
    
    console.log(`🔍 Searching for ${targetLanguage} projects with good-first-issues...\n`);
    
    // Search GitHub
    const { data: searchResult } = await github.search.repos({
      q: `language:${targetLanguage} stars:>=500 good-first-issues:>0 archived:false pushed:>${getDateMonthsAgo(3)}`,
      sort: "updated",
      order: "desc",
      per_page: 50, // Fetch more, filter to limit
    });
    
    // Filter to only repos we don't have
    const newRepos = searchResult.items.filter(
      (repo) => !existingSet.has(repo.full_name)
    );
    
    console.log(`📋 Found ${searchResult.items.length} repos, ${newRepos.length} are new\n`);
    
    // Limit how many we add
    const reposToAdd = newRepos.slice(0, DISCOVERY_LIMIT);
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 5: Sync new projects
    // ═══════════════════════════════════════════════════════════════════════
    
    let succeeded = 0;
    let failed = 0;
    let issuesSynced = 0;
    const errors: string[] = [];
    const addedProjects: string[] = [];
    
    for (const repo of reposToAdd) {
      try {
        const result = await syncProjectWithIssues(repo.full_name);
        
        if (result.project) {
          succeeded++;
          issuesSynced += result.issuesSynced;
          addedProjects.push(repo.full_name);
          console.log(`   ✅ Added: ${repo.full_name} (⭐ ${repo.stargazers_count})`);
        } else {
          failed++;
          errors.push(`Failed: ${repo.full_name}`);
        }
      } catch (error) {
        failed++;
        errors.push(`Error on ${repo.full_name}: ${error}`);
      }
      
      // Delay between requests
      await new Promise((r) => setTimeout(r, 150));
    }
    
    // ═══════════════════════════════════════════════════════════════════════
    // STEP 6: Log the operation
    // ═══════════════════════════════════════════════════════════════════════
    
    const duration = Date.now() - startTime;
    const rateLimitAfter = await getRateLimit();
    const apiCallsUsed = rateLimit.core.remaining - rateLimitAfter.core.remaining;
    
    await prisma.syncLog.create({
      data: {
        type: "discover",
        status: failed === 0 ? "success" : "partial",
        projectsProcessed: reposToAdd.length,
        projectsSucceeded: succeeded,
        projectsFailed: failed,
        issuesSynced,
        duration,
        apiCallsUsed,
        errors,
      },
    });
    
    console.log("\n" + "═".repeat(60));
    console.log("✅ CRON: Discovery Complete");
    console.log(`   Language: ${targetLanguage}`);
    console.log(`   New projects added: ${succeeded}`);
    console.log(`   Issues synced: ${issuesSynced}`);
    console.log(`   Duration: ${duration}ms`);
    console.log("═".repeat(60) + "\n");
    
    return NextResponse.json({
      success: true,
      message: "Discovery complete",
      result: {
        language: targetLanguage,
        searched: searchResult.items.length,
        newFound: newRepos.length,
        added: succeeded,
        failed,
        issuesSynced,
        duration: `${duration}ms`,
        addedProjects,
      },
      rateLimit: {
        remaining: rateLimitAfter.core.remaining,
        limit: rateLimitAfter.core.limit,
      },
    });
    
  } catch (error) {
    console.error("❌ Discovery failed:", error);
    
    await prisma.syncLog.create({
      data: {
        type: "discover",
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
        error: "Discovery failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/cron/discover-projects
 * 
 * Returns info about this endpoint
 */
export async function GET() {
  const recentLogs = await prisma.syncLog.findMany({
    where: { type: "discover" },
    orderBy: { createdAt: "desc" },
    take: 5,
  });
  
  const totalProjects = await prisma.project.count();
  
  // Get language breakdown
  const languageBreakdown = await prisma.project.groupBy({
    by: ["language"],
    _count: true,
    orderBy: { _count: { language: "desc" } },
    take: 10,
  });
  
  return NextResponse.json({
    endpoint: "POST /api/cron/discover-projects",
    description: "Searches GitHub for new quality projects to add",
    discoveryLimit: DISCOVERY_LIMIT,
    languages: DISCOVERY_LANGUAGES,
    
    currentStats: {
      totalProjects,
      topLanguages: languageBreakdown.map((l) => ({
        language: l.language || "Unknown",
        count: l._count,
      })),
    },
    
    recentDiscoveries: recentLogs.map((log) => ({
      status: log.status,
      added: log.projectsSucceeded,
      duration: `${log.duration}ms`,
      at: log.createdAt,
    })),
    
    usage: {
      local: `curl -X POST http://localhost:3000/api/cron/discover-projects`,
    },
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// Helper Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Get date string for X months ago (for GitHub search)
 */
function getDateMonthsAgo(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date.toISOString().split("T")[0]; // YYYY-MM-DD format
}


