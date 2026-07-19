/**
 * Dashboard Page
 * 
 * The user's personal dashboard showing:
 * - Contribution stats
 * - Upcoming program deadlines
 * - Bookmarked projects
 * - Recommended projects
 * - Good first issues
 */

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { 
  StatsCards, 
  UpcomingDeadlines, 
  QuickActions,
  BookmarkedProjects,
  RecommendedProjects,
  RecentIssues,
} from "@/components/dashboard";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

// Types for dashboard data
interface DashboardData {
  user: {
    id: string;
    name: string | null;
    image: string | null;
    githubUsername: string | null;
  };
  stats: {
    totalPRsCreated: number;
    totalPRsMerged: number;
    totalExternalPRs: number;
    totalIssuesCreated: number;
    totalCodeReviews: number;
    contributionStreak: number;
    mergeRate: number;
    topLanguages: string[];
  };
  bookmarks: {
    count: number;
    recent: Array<{
      id: string;
      createdAt: Date;
      project: {
        id: string;
        fullName: string;
        name: string;
        avatarUrl: string | null;
        stars: number;
        language: string | null;
        goodFirstIssueCount: number;
      };
    }>;
  };
  upcomingDeadlines: Array<{
    id: string;
    slug: string;
    name: string;
    shortName: string | null;
    logo: string | null;
    primaryColor: string | null;
    applicationCloseDate: Date | null;
    daysLeft: number | null;
    isPaid: boolean;
    stipendMin: number | null;
    stipendMax: number | null;
    stipendCurrency: string | null;
  }>;
  recommendedProjects: Array<{
    id: string;
    fullName: string;
    name: string;
    description: string | null;
    avatarUrl: string | null;
    stars: number;
    forks: number;
    language: string | null;
    topics: string[];
    goodFirstIssueCount: number;
    healthGrade: string | null;
  }>;
  recentIssues: Array<{
    id: string;
    title: string;
    url: string;
    labels: string[];
    comments: number;
    githubCreatedAt: Date;
    project: {
      id: string;
      fullName: string;
      avatarUrl: string | null;
      language: string | null;
    };
  }>;
}

async function getDashboardData(userId: string): Promise<DashboardData> {
  const now = new Date();

  // Fetch all data in parallel
  const [
    user,
    bookmarksData,
    bookmarksCount,
    upcomingPrograms,
    recentIssues,
  ] = await Promise.all([
    // User profile & stats
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        image: true,
        githubUsername: true,
        totalPRsCreated: true,
        totalPRsMerged: true,
        totalExternalPRs: true,
        totalIssuesCreated: true,
        totalCodeReviews: true,
        contributionStreak: true,
        topLanguages: true,
      },
    }),

    // Recent bookmarks
    prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        createdAt: true,
        project: {
          select: {
            id: true,
            fullName: true,
            name: true,
            avatarUrl: true,
            stars: true,
            language: true,
            goodFirstIssueCount: true,
          },
        },
      },
    }),

    // Bookmarks count
    prisma.bookmark.count({ where: { userId } }),

    // Upcoming deadlines (next 30 days)
    prisma.program.findMany({
      where: {
        isActive: true,
        applicationCloseDate: {
          gte: now,
          lte: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
        },
      },
      orderBy: { applicationCloseDate: "asc" },
      take: 5,
      select: {
        id: true,
        slug: true,
        name: true,
        shortName: true,
        logo: true,
        primaryColor: true,
        applicationCloseDate: true,
        isPaid: true,
        stipendMin: true,
        stipendMax: true,
        stipendCurrency: true,
      },
    }),

    // Recent good first issues
    prisma.issue.findMany({
      where: {
        state: "open",
        labels: { has: "good first issue" },
      },
      orderBy: { githubCreatedAt: "desc" },
      take: 10,
      select: {
        id: true,
        title: true,
        url: true,
        labels: true,
        comments: true,
        githubCreatedAt: true,
        project: {
          select: {
            id: true,
            fullName: true,
            avatarUrl: true,
            language: true,
          },
        },
      },
    }),
  ]);

  if (!user) {
    throw new Error("User not found");
  }

  // Calculate merge rate
  const mergeRate = user.totalPRsCreated && user.totalPRsCreated > 0
    ? Math.round((user.totalPRsMerged || 0) / user.totalPRsCreated * 100)
    : 0;

  // Calculate days left for deadlines
  const deadlines = upcomingPrograms.map((program) => ({
    ...program,
    daysLeft: program.applicationCloseDate
      ? Math.ceil((program.applicationCloseDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      : null,
  }));

  // Get recommended projects based on user's top languages
  let recommendedProjects: DashboardData["recommendedProjects"] = [];

  if (user.topLanguages && user.topLanguages.length > 0) {
    recommendedProjects = await prisma.project.findMany({
      where: {
        language: { in: user.topLanguages },
        hasGoodFirstIssues: true,
        isArchived: false,
        NOT: {
          bookmarks: {
            some: { userId },
          },
        },
      },
      orderBy: [
        { goodFirstIssueCount: "desc" },
        { stars: "desc" },
      ],
      take: 6,
      select: {
        id: true,
        fullName: true,
        name: true,
        description: true,
        avatarUrl: true,
        stars: true,
        forks: true,
        language: true,
        topics: true,
        goodFirstIssueCount: true,
        healthGrade: true,
      },
    });
  }

  // Fallback to popular projects if no language-based recommendations
  if (recommendedProjects.length === 0) {
    recommendedProjects = await prisma.project.findMany({
      where: {
        hasGoodFirstIssues: true,
        isArchived: false,
      },
      orderBy: [
        { goodFirstIssueCount: "desc" },
        { stars: "desc" },
      ],
      take: 6,
      select: {
        id: true,
        fullName: true,
        name: true,
        description: true,
        avatarUrl: true,
        stars: true,
        forks: true,
        language: true,
        topics: true,
        goodFirstIssueCount: true,
        healthGrade: true,
      },
    });
  }

  return {
    user: {
      id: user.id,
      name: user.name,
      image: user.image,
      githubUsername: user.githubUsername,
    },
    stats: {
      totalPRsCreated: user.totalPRsCreated || 0,
      totalPRsMerged: user.totalPRsMerged || 0,
      totalExternalPRs: user.totalExternalPRs || 0,
      totalIssuesCreated: user.totalIssuesCreated || 0,
      totalCodeReviews: user.totalCodeReviews || 0,
      contributionStreak: user.contributionStreak || 0,
      mergeRate,
      topLanguages: user.topLanguages || [],
    },
    bookmarks: {
      count: bookmarksCount,
      recent: bookmarksData,
    },
    upcomingDeadlines: deadlines,
    recommendedProjects,
    recentIssues,
  };
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return null; // Layout will handle redirect
  }

  const dashboardData = await getDashboardData(session.user.id);
  const firstName = dashboardData.user.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="mt-1 text-muted-foreground">
            Here&apos;s your open source journey at a glance.
          </p>
        </div>
        {dashboardData.user.githubUsername && (
          <Button variant="outline" size="sm" asChild className="hidden md:flex">
            <Link 
              href={`https://github.com/${dashboardData.user.githubUsername}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{dashboardData.user.githubUsername}
            </Link>
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <StatsCards 
        stats={dashboardData.stats} 
        bookmarksCount={dashboardData.bookmarks.count} 
      />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recommended Projects */}
          <RecommendedProjects 
            projects={dashboardData.recommendedProjects}
            topLanguages={dashboardData.stats.topLanguages}
          />

          {/* Recent Good First Issues */}
          <RecentIssues issues={dashboardData.recentIssues.map(issue => ({
            ...issue,
            githubCreatedAt: issue.githubCreatedAt.toISOString(),
          }))} />
        </div>

        {/* Right Column - Sidebar (1 col) */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <QuickActions />

          {/* Upcoming Deadlines */}
          <UpcomingDeadlines 
            deadlines={dashboardData.upcomingDeadlines.map(d => ({
              ...d,
              applicationCloseDate: d.applicationCloseDate?.toISOString() || null,
            }))} 
          />

          {/* Bookmarked Projects */}
          <BookmarkedProjects 
            bookmarks={{
              count: dashboardData.bookmarks.count,
              recent: dashboardData.bookmarks.recent.map(b => ({
                ...b,
                createdAt: b.createdAt.toISOString(),
              })),
            }} 
          />
        </div>
      </div>
    </div>
  );
}
