/**
 * GitHub Sync Service
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This service syncs data from GitHub to our database.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * WHAT IT DOES:
 * 1. Fetches repositories from GitHub (by topic, search, or direct URL)
 * 2. Transforms the data to match our database schema
 * 3. Saves/updates projects in PostgreSQL via Prisma
 * 
 * SYNC STRATEGIES:
 * - By Search: Search for repos with specific criteria (stars, language)
 * - By Topic: Fetch repos tagged with topics like "good-first-issues"
 * - By List: Sync a predefined list of popular repos
 * - By Discovery: Find trending/new repos automatically
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { github, githubGraphQL, parseFullName } from "../github";
import { prisma } from "../prisma";
import type { Project, Issue } from "@prisma/client";
import { calculateSyncTier } from "./sync-scheduler";

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Result of a sync operation
 */
export interface SyncResult {
  success: boolean;
  synced: number;      // How many projects were synced
  created: number;     // How many new projects
  updated: number;     // How many existing projects updated
  failed: number;      // How many failed
  errors: string[];    // Error messages
  duration: number;    // How long it took (ms)
}

/**
 * Options for searching repositories
 */
export interface SearchOptions {
  query?: string;           // Search query
  language?: string;        // Filter by language
  minStars?: number;        // Minimum stars
  hasGoodFirstIssues?: boolean;  // Has "good first issue" label
  sort?: "stars" | "updated" | "forks";
  perPage?: number;         // Results per page (max 100)
  maxResults?: number;      // Total max results to fetch
}

// ═══════════════════════════════════════════════════════════════════════════
// Core Sync Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Sync a single repository by its full name (owner/repo)
 * 
 * Example: await syncRepository("vercel/next.js")
 * 
 * This fetches:
 * - Basic repo info (stars, forks, description)
 * - Topics/tags
 * - Good first issue count
 * - Community profile (has README, contributing guide, etc.)
 */
export async function syncRepository(fullName: string): Promise<Project | null> {
  const { owner, repo } = parseFullName(fullName);
  
  console.log(`📦 Syncing repository: ${fullName}`);
  
  try {
    // Fetch repository data from GitHub REST API
    const { data: repoData } = await github.repos.get({ owner, repo });
    
    // Fetch "good first issue" count
    // We use search API to count issues with this label
    const { data: goodFirstIssues } = await github.search.issuesAndPullRequests({
      q: `repo:${fullName} is:issue is:open label:"good first issue"`,
      per_page: 1, // We only need the total_count
    });
    
    // Calculate sync tier based on star count
    const syncTier = calculateSyncTier(repoData.stargazers_count);
    
    // Transform GitHub data to our schema
    const projectData = {
      // GitHub identifiers
      githubId: repoData.id,
      fullName: repoData.full_name,
      owner: repoData.owner.login,
      name: repoData.name,
      
      // Basic info
      description: repoData.description,
      avatarUrl: repoData.owner.avatar_url,
      homepageUrl: repoData.homepage,
      
      // Stats
      stars: repoData.stargazers_count,
      forks: repoData.forks_count,
      watchers: repoData.subscribers_count, // "watchers" in API is actually subscribers
      openIssues: repoData.open_issues_count,
      
      // Metadata
      language: repoData.language,
      topics: repoData.topics || [],
      license: repoData.license?.spdx_id || null,
      
      // Flags
      isArchived: repoData.archived,
      isFork: repoData.fork,
      
      // Contribution info
      hasGoodFirstIssues: goodFirstIssues.total_count > 0,
      goodFirstIssueCount: goodFirstIssues.total_count,
      
      // Sync tier (determines refresh frequency)
      syncTier,
      
      // Timestamps
      githubCreatedAt: new Date(repoData.created_at),
      githubPushedAt: repoData.pushed_at ? new Date(repoData.pushed_at) : null,
      lastSyncedAt: new Date(),
    };
    
    // Upsert: Create if doesn't exist, update if it does
    // We use githubId as the unique identifier
    const project = await prisma.project.upsert({
      where: { githubId: repoData.id },
      create: projectData,
      update: projectData,
    });
    
    console.log(`✅ Synced: ${fullName} (⭐ ${repoData.stargazers_count})`);
    return project;
    
  } catch (error) {
    console.error(`❌ Failed to sync ${fullName}:`, error);
    return null;
  }
}

/**
 * Sync multiple repositories from a list
 * 
 * Example: await syncRepositories(["vercel/next.js", "facebook/react"])
 */
export async function syncRepositories(fullNames: string[]): Promise<SyncResult> {
  const startTime = Date.now();
  const result: SyncResult = {
    success: true,
    synced: 0,
    created: 0,
    updated: 0,
    failed: 0,
    errors: [],
    duration: 0,
  };
  
  console.log(`\n🚀 Starting sync of ${fullNames.length} repositories...\n`);
  
  for (const fullName of fullNames) {
    // Check if project already exists
    const existing = await prisma.project.findFirst({
      where: { fullName },
    });
    
    const project = await syncRepository(fullName);
    
    if (project) {
      result.synced++;
      if (existing) {
        result.updated++;
      } else {
        result.created++;
      }
    } else {
      result.failed++;
      result.errors.push(`Failed to sync: ${fullName}`);
    }
    
    // Small delay to be nice to GitHub API (not required, but good practice)
    await sleep(100);
  }
  
  result.duration = Date.now() - startTime;
  result.success = result.failed === 0;
  
  console.log(`\n📊 Sync complete!`);
  console.log(`   ✅ Synced: ${result.synced}`);
  console.log(`   🆕 Created: ${result.created}`);
  console.log(`   🔄 Updated: ${result.updated}`);
  console.log(`   ❌ Failed: ${result.failed}`);
  console.log(`   ⏱️ Duration: ${result.duration}ms\n`);
  
  return result;
}

/**
 * Search and sync repositories from GitHub
 * 
 * This uses GitHub Search API to find repos matching criteria,
 * then syncs them to our database.
 * 
 * Example:
 *   await searchAndSync({
 *     language: "typescript",
 *     minStars: 1000,
 *     hasGoodFirstIssues: true,
 *     maxResults: 50,
 *   });
 */
export async function searchAndSync(options: SearchOptions): Promise<SyncResult> {
  const {
    query = "",
    language,
    minStars = 100,
    hasGoodFirstIssues = false,
    sort = "stars",
    perPage = 30,
    maxResults = 100,
  } = options;
  
  // Build search query
  // GitHub search syntax: https://docs.github.com/en/search-github/searching-on-github
  const queryParts: string[] = [];
  
  if (query) queryParts.push(query);
  if (language) queryParts.push(`language:${language}`);
  if (minStars) queryParts.push(`stars:>=${minStars}`);
  if (hasGoodFirstIssues) queryParts.push(`good-first-issues:>0`);
  
  // Always filter out archived repos
  queryParts.push("archived:false");
  
  const searchQuery = queryParts.join(" ");
  
  console.log(`\n🔍 Searching GitHub: "${searchQuery}"`);
  console.log(`   Sort: ${sort}, Max results: ${maxResults}\n`);
  
  const startTime = Date.now();
  const result: SyncResult = {
    success: true,
    synced: 0,
    created: 0,
    updated: 0,
    failed: 0,
    errors: [],
    duration: 0,
  };
  
  try {
    // Fetch search results
    // Note: Search API has different rate limits (30 requests/min)
    const { data } = await github.search.repos({
      q: searchQuery,
      sort,
      order: "desc",
      per_page: Math.min(perPage, maxResults),
    });
    
    console.log(`📋 Found ${data.total_count} repositories, syncing top ${data.items.length}...\n`);
    
    // Sync each found repository
    const fullNames = data.items.map((repo) => repo.full_name);
    const syncResult = await syncRepositories(fullNames);
    
    // Merge results
    Object.assign(result, syncResult);
    
  } catch (error) {
    result.success = false;
    result.errors.push(error instanceof Error ? error.message : "Search failed");
    console.error("❌ Search failed:", error);
  }
  
  result.duration = Date.now() - startTime;
  return result;
}

// ═══════════════════════════════════════════════════════════════════════════
// Pre-defined Sync Lists
// ═══════════════════════════════════════════════════════════════════════════

/**
 * List of popular open source projects to seed our database
 * These are well-known, active, beginner-friendly projects
 */
export const SEED_REPOSITORIES = [
  // Frontend Frameworks
  "facebook/react",
  "vuejs/vue",
  "sveltejs/svelte",
  "angular/angular",
  
  // Meta-frameworks
  "vercel/next.js",
  "nuxt/nuxt",
  "remix-run/remix",
  
  // Build Tools
  "vitejs/vite",
  "webpack/webpack",
  "esbuild/esbuild",
  
  // State Management
  "reduxjs/redux",
  "pmndrs/zustand",
  "TanStack/query",
  
  // UI Libraries
  "shadcn-ui/ui",
  "tailwindlabs/tailwindcss",
  "chakra-ui/chakra-ui",
  
  // Backend
  "nodejs/node",
  "expressjs/express",
  "nestjs/nest",
  "fastify/fastify",
  
  // Databases & ORMs
  "prisma/prisma",
  "drizzle-team/drizzle-orm",
  
  // TypeScript
  "microsoft/TypeScript",
  
  // Runtimes
  "denoland/deno",
  "oven-sh/bun",
  
  // DevTools
  "microsoft/vscode",
  "prettier/prettier",
  "eslint/eslint",
];

/**
 * Sync the seed repositories to populate the database
 */
export async function syncSeedRepositories(): Promise<SyncResult> {
  console.log("\n🌱 Syncing seed repositories...\n");
  return syncRepositories(SEED_REPOSITORIES);
}

// ═══════════════════════════════════════════════════════════════════════════
// Utility Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Simple sleep function for rate limiting
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Get sync statistics
 */
export async function getSyncStats() {
  const totalProjects = await prisma.project.count();
  const projectsWithGoodFirstIssues = await prisma.project.count({
    where: { hasGoodFirstIssues: true },
  });
  const totalIssues = await prisma.issue.count();
  const lastSynced = await prisma.project.findFirst({
    orderBy: { lastSyncedAt: "desc" },
    select: { lastSyncedAt: true },
  });
  
  return {
    totalProjects,
    projectsWithGoodFirstIssues,
    totalIssues,
    lastSyncedAt: lastSynced?.lastSyncedAt || null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// ISSUE SYNCING
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Labels we consider "beginner-friendly"
 * We only sync issues with these labels
 */
export const BEGINNER_LABELS = [
  "good first issue",
  "good-first-issue",
  "help wanted",
  "help-wanted",
  "beginner",
  "beginner-friendly",
  "easy",
  "first-timers-only",
  "up-for-grabs",
  "contributions welcome",
];

/**
 * Sync issues for a single project
 * 
 * This fetches all open issues with beginner-friendly labels
 * and saves them to our Issue table.
 * 
 * @param projectId - Our database ID for the project
 * @param fullName - GitHub repo name (e.g., "vercel/next.js")
 * @returns Number of issues synced
 */
export async function syncIssuesForProject(
  projectId: string,
  fullName: string
): Promise<{ synced: number; closed: number }> {
  const { owner, repo } = parseFullName(fullName);
  
  console.log(`   🏷️ Syncing issues for ${fullName}...`);
  
  let synced = 0;
  let closed = 0;
  
  try {
    // Fetch open issues with "good first issue" or "help wanted" labels
    // We use GitHub's issue search which is more flexible
    const { data: searchResult } = await github.search.issuesAndPullRequests({
      q: `repo:${fullName} is:issue is:open label:"good first issue","help wanted"`,
      sort: "created",
      order: "desc",
      per_page: 50, // Get up to 50 issues per project
    });
    
    const issues = searchResult.items;
    
    // Track which GitHub issue IDs we found (to detect closed issues later)
    // Using BigInt because GitHub issue IDs exceed 32-bit integer max
    const foundGithubIds = new Set<bigint>();
    
    for (const issue of issues) {
      // Convert to BigInt for storage
      const githubIdBigInt = BigInt(issue.id);
      foundGithubIds.add(githubIdBigInt);
      
      // Extract label names
      const labels = issue.labels
        .map((label) => (typeof label === "string" ? label : label.name))
        .filter((name): name is string => !!name);
      
      // Prepare issue data
      // Note: githubId must be BigInt to handle large GitHub IDs (>2.1 billion)
      const issueData = {
        projectId,
        githubId: githubIdBigInt, // BigInt for large IDs
        number: issue.number,
        title: issue.title,
        body: issue.body || null,
        url: issue.html_url,
        state: issue.state,
        labels,
        authorUsername: issue.user?.login || "unknown",
        authorAvatar: issue.user?.avatar_url || null,
        comments: issue.comments,
        reactions: issue.reactions?.total_count || 0,
        githubCreatedAt: new Date(issue.created_at),
        githubUpdatedAt: new Date(issue.updated_at),
        lastSyncedAt: new Date(),
      };
      
      // Upsert: Create if new, update if exists
      await prisma.issue.upsert({
        where: { githubId: githubIdBigInt },
        create: issueData,
        update: issueData,
      });
      
      synced++;
    }
    
    // DELETE issues that are no longer open (closed or assigned)
    // We only care about open issues for contribution - no need to keep stale ones
    const deletedIssues = await prisma.issue.deleteMany({
      where: {
        projectId,
        githubId: {
          notIn: Array.from(foundGithubIds),
        },
      },
    });
    
    closed = deletedIssues.count;
    
    console.log(`   ✅ Synced ${synced} issues (${closed} stale issues deleted)`);
    
  } catch (error) {
    console.error(`   ❌ Failed to sync issues for ${fullName}:`, error);
  }
  
  return { synced, closed };
}

/**
 * Sync a project AND its issues together
 * 
 * This is the main function used by cron jobs.
 * It syncs the project metadata AND fetches its beginner-friendly issues.
 */
export async function syncProjectWithIssues(
  fullName: string
): Promise<{ project: Project | null; issuesSynced: number }> {
  // First, sync the project
  const project = await syncRepository(fullName);
  
  if (!project) {
    return { project: null, issuesSynced: 0 };
  }
  
  // Then, sync its issues (only if project has good first issues)
  let issuesSynced = 0;
  
  if (project.hasGoodFirstIssues) {
    const result = await syncIssuesForProject(project.id, fullName);
    issuesSynced = result.synced;
  }
  
  return { project, issuesSynced };
}

/**
 * Sync issues for multiple projects
 */
export async function syncIssuesForProjects(
  projects: Array<{ id: string; fullName: string }>
): Promise<{ totalSynced: number; totalClosed: number }> {
  let totalSynced = 0;
  let totalClosed = 0;
  
  for (const project of projects) {
    const result = await syncIssuesForProject(project.id, project.fullName);
    totalSynced += result.synced;
    totalClosed += result.closed;
    
    // Small delay between projects
    await sleep(100);
  }
  
  return { totalSynced, totalClosed };
}



