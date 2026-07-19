/**
 * Admin Sync Management Page
 */

import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SyncControls } from "@/components/admin/sync/sync-controls";

async function getSyncStats() {
  const now = new Date();
  const today = new Date(now.setHours(0, 0, 0, 0));
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalProjects,
    neverSynced,
    syncedToday,
    syncedThisWeek,
    staleProjects,
    hotTier,
    warmTier,
    coldTier,
    frozenTier,
    recentlySynced,
    needingSync,
    totalUsers,
    usersSynced,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { lastSyncedAt: null } }),
    prisma.project.count({ where: { lastSyncedAt: { gte: today } } }),
    prisma.project.count({ where: { lastSyncedAt: { gte: weekAgo } } }),
    prisma.project.count({
      where: {
        lastSyncedAt: { lt: weekAgo },
        isArchived: false,
      },
    }),
    prisma.project.count({ where: { syncTier: "hot" } }),
    prisma.project.count({ where: { syncTier: "warm" } }),
    prisma.project.count({ where: { syncTier: "cold" } }),
    prisma.project.count({ where: { syncTier: "frozen" } }),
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
    prisma.user.count(),
    prisma.user.count({ where: { lastGithubSync: { not: null } } }),
  ]);

  return {
    projects: {
      total: totalProjects,
      neverSynced,
      syncedToday,
      syncedThisWeek,
      staleProjects,
      tierDistribution: {
        hot: hotTier,
        warm: warmTier,
        cold: coldTier,
        frozen: frozenTier,
      },
      recentlySynced,
      needingSync,
    },
    users: {
      total: totalUsers,
      synced: usersSynced,
      notSynced: totalUsers - usersSynced,
    },
  };
}

export default async function AdminSyncPage() {
  const stats = await getSyncStats();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Sync Management</h1>
        <p className="text-muted-foreground">
          Monitor and trigger GitHub data synchronization
        </p>
      </div>

      {/* Sync Controls */}
      <SyncControls />

      {/* Project Sync Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Total Projects"
          value={stats.projects.total}
          color="violet"
        />
        <StatCard
          label="Synced Today"
          value={stats.projects.syncedToday}
          color="green"
        />
        <StatCard
          label="Never Synced"
          value={stats.projects.neverSynced}
          color="amber"
        />
        <StatCard
          label="Stale (7+ days)"
          value={stats.projects.staleProjects}
          color="red"
        />
      </div>

      {/* Tier Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Sync Tier Distribution</CardTitle>
          <CardDescription>
            Projects by sync frequency tier
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <TierCard tier="hot" count={stats.projects.tierDistribution.hot} description="Every 6 hours" />
            <TierCard tier="warm" count={stats.projects.tierDistribution.warm} description="Every 24 hours" />
            <TierCard tier="cold" count={stats.projects.tierDistribution.cold} description="Every 7 days" />
            <TierCard tier="frozen" count={stats.projects.tierDistribution.frozen} description="Manual only" />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recently Synced */}
        <Card>
          <CardHeader>
            <CardTitle>Recently Synced</CardTitle>
            <CardDescription>
              Last 5 projects synced
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.projects.recentlySynced.length > 0 ? (
              <div className="space-y-2">
                {stats.projects.recentlySynced.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <div>
                      <p className="font-medium text-foreground">{project.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {project.lastSyncedAt
                          ? formatRelativeTime(new Date(project.lastSyncedAt))
                          : "Never"}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">{project.syncTier}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No recent syncs</p>
            )}
          </CardContent>
        </Card>

        {/* Needing Sync */}
        <Card>
          <CardHeader>
            <CardTitle>Needing Sync</CardTitle>
            <CardDescription>
              Projects that need to be synced
            </CardDescription>
          </CardHeader>
          <CardContent>
            {stats.projects.needingSync.length > 0 ? (
              <div className="space-y-2">
                {stats.projects.needingSync.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-500/10 p-3"
                  >
                    <div>
                      <p className="font-medium text-foreground">{project.fullName}</p>
                      <p className="text-xs text-amber-600">
                        {project.lastSyncedAt
                          ? `Last synced ${formatRelativeTime(new Date(project.lastSyncedAt))}`
                          : "Never synced"}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground">{project.syncTier}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-green-600">✓ All projects are up to date!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* User Sync Stats */}
      <Card>
        <CardHeader>
          <CardTitle>User Sync Status</CardTitle>
          <CardDescription>
            GitHub profile synchronization for users
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border bg-card p-4">
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold text-foreground">{stats.users.total}</p>
            </div>
            <div className="rounded-lg border border-green-200 bg-green-500/10 p-4">
              <p className="text-sm text-green-600">Synced</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-400">{stats.users.synced}</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-500/10 p-4">
              <p className="text-sm text-amber-600">Not Synced</p>
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-400">{stats.users.notSynced}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "violet" | "green" | "amber" | "red";
}) {
  const colors = {
    violet: "border-violet-200 bg-violet-500/10",
    green: "border-green-200 bg-green-500/10",
    amber: "border-amber-200 bg-amber-500/10",
    red: "border-red-200 bg-red-500/10",
  };

  return (
    <div className={`rounded-lg border p-4 ${colors[color]}`}>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function TierCard({
  tier,
  count,
  description,
}: {
  tier: string;
  count: number;
  description: string;
}) {
  const colors: Record<string, string> = {
    hot: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200",
    warm: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-200",
    cold: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-200",
    frozen: "bg-muted text-foreground border",
  };

  return (
    <div className={`rounded-lg border p-4 ${colors[tier]}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium capitalize">{tier}</span>
        <span className="text-2xl font-bold">{count}</span>
      </div>
      <p className="text-xs opacity-70 mt-1">{description}</p>
    </div>
  );
}

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}


