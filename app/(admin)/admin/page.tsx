/**
 * Admin Dashboard Page
 * 
 * Shows overview statistics and quick actions for the admin.
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

// Fetch dashboard stats from database
async function getDashboardStats() {
  const now = new Date();
  const today = new Date(now.setHours(0, 0, 0, 0));
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalProjects,
    totalPrograms,
    totalUsers,
    totalAdmins,
    projectsWithGoodFirstIssues,
    recentProjects,
    recentUsers,
    projectsNeverSynced,
    
    // Health distribution
    healthAPlus,
    healthA,
    healthB,
    healthC,
    healthD,
    healthF,
    
    // Top languages
    languageDistribution,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.program.count(),
    prisma.user.count(),
    prisma.user.count({ where: { role: "admin" } }),
    prisma.project.count({ where: { hasGoodFirstIssues: true } }),
    prisma.project.count({
      where: { createdAt: { gte: weekAgo } },
    }),
    prisma.user.count({
      where: { createdAt: { gte: weekAgo } },
    }),
    prisma.project.count({ where: { lastSyncedAt: null } }),
    
    // Health grades
    prisma.project.count({ where: { healthGrade: "A+" } }),
    prisma.project.count({ where: { healthGrade: "A" } }),
    prisma.project.count({ where: { healthGrade: "B" } }),
    prisma.project.count({ where: { healthGrade: "C" } }),
    prisma.project.count({ where: { healthGrade: "D" } }),
    prisma.project.count({ where: { healthGrade: "F" } }),
    
    // Languages
    prisma.project.groupBy({
      by: ["language"],
      _count: { language: true },
      orderBy: { _count: { language: "desc" } },
      take: 5,
      where: { language: { not: null } },
    }),
  ]);

  return {
    totalProjects,
    totalPrograms,
    totalUsers,
    totalAdmins,
    projectsWithGoodFirstIssues,
    recentProjects,
    recentUsers,
    projectsNeverSynced,
    healthDistribution: {
      "A+": healthAPlus,
      "A": healthA,
      "B": healthB,
      "C": healthC,
      "D": healthD,
      "F": healthF,
    },
    topLanguages: languageDistribution.map((l) => ({
      language: l.language,
      count: l._count.language,
    })),
  };
}

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your open source hub statistics
        </p>
      </div>

      {/* Main Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Projects"
          value={stats.totalProjects}
          description={`${stats.recentProjects} added this week`}
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
            </svg>
          }
          href="/admin/projects"
          color="violet"
        />
        
        <StatsCard
          title="Programs"
          value={stats.totalPrograms}
          description="GSoC, Hacktoberfest, etc."
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 012.916.52 6.003 6.003 0 01-5.395 4.972m0 0a6.726 6.726 0 01-2.749 1.35m0 0a6.772 6.772 0 01-3.044 0" />
            </svg>
          }
          href="/admin/programs"
          color="amber"
        />
        
        <StatsCard
          title="Total Users"
          value={stats.totalUsers}
          description={`${stats.totalAdmins} admins, ${stats.recentUsers} new this week`}
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
          href="/admin/users"
          color="emerald"
        />
        
        <StatsCard
          title="Good First Issues"
          value={stats.projectsWithGoodFirstIssues}
          description="Projects with beginner issues"
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          href="/admin/projects?hasGoodFirstIssues=true"
          color="sky"
        />
      </div>

      {/* Secondary Content */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Health Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Project Health Distribution</CardTitle>
            <CardDescription>
              Health grades across all projects
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats.healthDistribution).map(([grade, count]) => (
                <HealthBar key={grade} grade={grade} count={count} total={stats.totalProjects} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Languages */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Top Languages</CardTitle>
            <CardDescription>
              Most popular programming languages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.topLanguages.map((lang, index) => (
                <div key={lang.language} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                      {index + 1}
                    </span>
                    <span className="font-medium text-foreground">{lang.language}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{lang.count} projects</span>
                </div>
              ))}
              {stats.topLanguages.length === 0 && (
                <p className="text-sm text-muted-foreground">No language data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Quick Actions</CardTitle>
          <CardDescription>
            Common administrative tasks
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickActionButton
              href="/admin/projects/new"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              }
              label="Add Project"
            />
            <QuickActionButton
              href="/admin/programs/new"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
              }
              label="Add Program"
            />
            <QuickActionButton
              href="/admin/sync"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                </svg>
              }
              label="Sync Projects"
            />
            <QuickActionButton
              href="/admin/users"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
              }
              label="Manage Users"
            />
          </div>
        </CardContent>
      </Card>

      {/* Alerts / Warnings */}
      {stats.projectsNeverSynced > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-500/10 p-4">
          <div className="flex items-start gap-3">
            <svg className="h-5 w-5 text-amber-600 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div>
              <p className="font-medium text-amber-800">
                {stats.projectsNeverSynced} projects have never been synced
              </p>
              <p className="text-sm text-amber-700 dark:text-amber-400 mt-1">
                Visit the <Link href="/admin/sync" className="underline hover:no-underline">Sync page</Link> to update project data from GitHub.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Components
// ═══════════════════════════════════════════════════════════════════════════

interface StatsCardProps {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
  href: string;
  color: "violet" | "amber" | "emerald" | "sky";
}

function StatsCard({ title, value, description, icon, href, color }: StatsCardProps) {
  const colorClasses = {
    violet: "bg-violet-500/10 text-violet-600",
    amber: "bg-amber-500/10 text-amber-600",
    emerald: "bg-emerald-500/10 text-emerald-600",
    sky: "bg-sky-500/10 text-sky-600",
  };

  return (
    <Link href={href}>
      <Card className="transition-all hover:shadow-md hover:border">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>
          <div className={`rounded-lg p-2 ${colorClasses[color]}`}>
            {icon}
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-foreground">{value.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground mt-1">{description}</p>
        </CardContent>
      </Card>
    </Link>
  );
}

interface HealthBarProps {
  grade: string;
  count: number;
  total: number;
}

function HealthBar({ grade, count, total }: HealthBarProps) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  
  const gradeColors: Record<string, string> = {
    "A+": "bg-emerald-500",
    "A": "bg-green-500",
    "B": "bg-lime-500",
    "C": "bg-yellow-500",
    "D": "bg-orange-500",
    "F": "bg-red-500",
  };

  return (
    <div className="flex items-center gap-3">
      <span className="w-8 text-sm font-semibold text-foreground">{grade}</span>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${gradeColors[grade] || "bg-muted-foreground"} transition-all`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-12 text-right text-sm text-muted-foreground">{count}</span>
    </div>
  );
}

interface QuickActionButtonProps {
  href: string;
  icon: React.ReactNode;
  label: string;
}

function QuickActionButton({ href, icon, label }: QuickActionButtonProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border bg-card p-3 transition-all hover:border-violet-300 hover:bg-violet-500/10 hover:shadow-sm"
    >
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-sm font-medium text-foreground">{label}</span>
    </Link>
  );
}


