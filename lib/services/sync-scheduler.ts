/**
 * Sync Scheduler Service
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * This service determines WHICH projects need syncing and WHEN.
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * SYNC TIERS:
 * - hot:      50k+ stars → sync every 6 hours
 * - popular:  5k-50k stars → sync every 24 hours
 * - active:   1k-5k stars → sync every 3 days
 * - standard: <1k stars → sync weekly
 * 
 * WHY TIERS?
 * - Popular projects change more often (more stars, PRs, issues)
 * - Users care more about popular projects being accurate
 * - We have limited API calls, so prioritize wisely
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 */

import { prisma } from "../prisma";

// ═══════════════════════════════════════════════════════════════════════════
// Types
// ═══════════════════════════════════════════════════════════════════════════

export type SyncTier = "hot" | "popular" | "active" | "standard";

export interface TierConfig {
  name: SyncTier;
  minStars: number;
  maxStars: number | null;
  syncIntervalHours: number;
}

// ═══════════════════════════════════════════════════════════════════════════
// Tier Configuration
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Tier definitions with their sync intervals
 */
export const TIER_CONFIG: TierConfig[] = [
  {
    name: "hot",
    minStars: 50000,
    maxStars: null,        // No upper limit
    syncIntervalHours: 6,  // Every 6 hours
  },
  {
    name: "popular",
    minStars: 5000,
    maxStars: 49999,
    syncIntervalHours: 24, // Every 24 hours
  },
  {
    name: "active",
    minStars: 1000,
    maxStars: 4999,
    syncIntervalHours: 72, // Every 3 days
  },
  {
    name: "standard",
    minStars: 0,
    maxStars: 999,
    syncIntervalHours: 168, // Every 7 days
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// Core Functions
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Calculate the sync tier for a project based on its star count
 * 
 * @param stars - Number of GitHub stars
 * @returns The sync tier name
 * 
 * Example:
 *   calculateSyncTier(120000) → "hot"
 *   calculateSyncTier(15000)  → "popular"
 *   calculateSyncTier(2500)   → "active"
 *   calculateSyncTier(500)    → "standard"
 */
export function calculateSyncTier(stars: number): SyncTier {
  if (stars >= 50000) return "hot";
  if (stars >= 5000) return "popular";
  if (stars >= 1000) return "active";
  return "standard";
}

/**
 * Get the sync interval (in hours) for a tier
 */
export function getSyncIntervalHours(tier: SyncTier): number {
  const config = TIER_CONFIG.find((t) => t.name === tier);
  return config?.syncIntervalHours ?? 168; // Default to weekly
}

/**
 * Get projects that are DUE for syncing
 * 
 * A project is "due" if:
 * - It has never been synced (lastSyncedAt is null), OR
 * - Time since lastSyncedAt > tier's sync interval
 * 
 * @param limit - Maximum number of projects to return
 * @returns Array of projects that need syncing
 */
export async function getProjectsDueForSync(limit: number = 50) {
  const now = new Date();
  
  console.log("\n📋 Finding projects due for sync...\n");
  
  // Query for projects in each tier that need syncing
  // We use raw conditions because Prisma doesn't easily support
  // dynamic date comparisons based on tier
  
  const projects = await prisma.project.findMany({
    where: {
      // Not archived
      isArchived: false,
      
      // Either never synced, or sync interval has passed
      OR: [
        // Never synced
        { lastSyncedAt: null },
        
        // Hot tier: last synced > 6 hours ago
        {
          syncTier: "hot",
          lastSyncedAt: {
            lt: new Date(now.getTime() - 6 * 60 * 60 * 1000),
          },
        },
        
        // Popular tier: last synced > 24 hours ago
        {
          syncTier: "popular",
          lastSyncedAt: {
            lt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
          },
        },
        
        // Active tier: last synced > 72 hours ago
        {
          syncTier: "active",
          lastSyncedAt: {
            lt: new Date(now.getTime() - 72 * 60 * 60 * 1000),
          },
        },
        
        // Standard tier: last synced > 168 hours (7 days) ago
        {
          syncTier: "standard",
          lastSyncedAt: {
            lt: new Date(now.getTime() - 168 * 60 * 60 * 1000),
          },
        },
      ],
    },
    
    // Order by:
    // 1. Hot projects first (they're most important)
    // 2. Then by how long since last sync (oldest first)
    orderBy: [
      { syncTier: "asc" }, // "active" < "hot" < "popular" < "standard" alphabetically... 
      { lastSyncedAt: "asc" }, // Null/oldest first
    ],
    
    // Only get what we need
    select: {
      id: true,
      fullName: true,
      stars: true,
      syncTier: true,
      lastSyncedAt: true,
    },
    
    take: limit,
  });
  
  console.log(`📊 Found ${projects.length} projects due for sync:`);
  
  // Log breakdown by tier
  const tierCounts = projects.reduce((acc, p) => {
    acc[p.syncTier] = (acc[p.syncTier] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  Object.entries(tierCounts).forEach(([tier, count]) => {
    console.log(`   ${tier}: ${count} projects`);
  });
  
  return projects;
}

/**
 * Update the sync tier for a project based on its current star count
 * Call this after syncing a project to keep tier accurate
 */
export async function updateProjectSyncTier(projectId: string, stars: number) {
  const newTier = calculateSyncTier(stars);
  
  await prisma.project.update({
    where: { id: projectId },
    data: { syncTier: newTier },
  });
  
  return newTier;
}

/**
 * Update sync tiers for ALL projects
 * Useful to run occasionally to ensure tiers are accurate
 */
export async function recalculateAllSyncTiers() {
  console.log("\n🔄 Recalculating sync tiers for all projects...\n");
  
  const projects = await prisma.project.findMany({
    select: { id: true, stars: true, syncTier: true },
  });
  
  let updated = 0;
  
  for (const project of projects) {
    const correctTier = calculateSyncTier(project.stars);
    
    if (project.syncTier !== correctTier) {
      await prisma.project.update({
        where: { id: project.id },
        data: { syncTier: correctTier },
      });
      updated++;
    }
  }
  
  console.log(`✅ Updated ${updated} out of ${projects.length} projects\n`);
  
  return { total: projects.length, updated };
}

/**
 * Get sync statistics for monitoring
 */
export async function getSyncStats() {
  // Count projects by tier
  const tierCounts = await prisma.project.groupBy({
    by: ["syncTier"],
    _count: true,
  });
  
  // Count projects never synced
  const neverSynced = await prisma.project.count({
    where: { lastSyncedAt: null },
  });
  
  // Get last sync log
  const lastSync = await prisma.syncLog.findFirst({
    orderBy: { createdAt: "desc" },
  });
  
  // Format tier counts
  const tiers = tierCounts.reduce((acc, { syncTier, _count }) => {
    acc[syncTier] = _count;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    tiers,
    neverSynced,
    lastSync: lastSync
      ? {
          type: lastSync.type,
          status: lastSync.status,
          projectsProcessed: lastSync.projectsProcessed,
          duration: `${lastSync.duration}ms`,
          createdAt: lastSync.createdAt,
        }
      : null,
  };
}




