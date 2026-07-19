/**
 * Bookmarks Page
 * 
 * Shows all user's bookmarked projects with search and filtering.
 */

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bookmark, 
  Star, 
  GitFork, 
  ExternalLink,
  Search,
  Calendar
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { BookmarkButton } from "@/components/shared/bookmark-button";

interface BookmarkedProject {
  id: string;
  createdAt: Date;
  project: {
    id: string;
    fullName: string;
    owner: string;
    name: string;
    description: string | null;
    avatarUrl: string | null;
    stars: number;
    forks: number;
    language: string | null;
    topics: string[];
    hasGoodFirstIssues: boolean;
    goodFirstIssueCount: number;
    healthGrade: string | null;
    isArchived: boolean;
    githubPushedAt: Date | null;
  };
}

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}

function timeAgo(date: Date): string {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 604800)}w ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const healthColors: Record<string, string> = {
  "A+": "bg-green-500/10 text-green-700 dark:text-green-400",
  "A": "bg-green-500/10 text-green-700 dark:text-green-400",
  "B": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "C": "bg-yellow-500/10 text-yellow-700",
  "D": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  "F": "bg-red-500/10 text-red-700 dark:text-red-400",
};

async function getBookmarks(userId: string): Promise<BookmarkedProject[]> {
  return prisma.bookmark.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      project: {
        select: {
          id: true,
          fullName: true,
          owner: true,
          name: true,
          description: true,
          avatarUrl: true,
          stars: true,
          forks: true,
          language: true,
          topics: true,
          hasGoodFirstIssues: true,
          goodFirstIssueCount: true,
          healthGrade: true,
          isArchived: true,
          githubPushedAt: true,
        },
      },
    },
  });
}

export default async function BookmarksPage() {
  const session = await auth();

  if (!session?.user?.id) {
    return null; // Layout will handle redirect
  }

  const bookmarks = await getBookmarks(session.user.id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground flex items-center gap-3">
            <Bookmark className="h-7 w-7 text-purple-600" />
            Bookmarks
          </h1>
          <p className="text-muted-foreground mt-1">
            Projects you&apos;ve saved for later. {bookmarks.length > 0 && `(${bookmarks.length} saved)`}
          </p>
        </div>
        <Button asChild>
          <Link href="/explore">
            <Search className="h-4 w-4 mr-2" />
            Explore Projects
          </Link>
        </Button>
      </div>

      {/* Empty State */}
      {bookmarks.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="h-20 w-20 rounded-full bg-purple-500/10 flex items-center justify-center mb-6">
                <Bookmark className="h-10 w-10 text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                No bookmarks yet
              </h3>
              <p className="text-muted-foreground max-w-md mb-6">
                Save projects you&apos;re interested in contributing to. 
                Bookmarked projects will appear here for quick access.
              </p>
              <Button asChild>
                <Link href="/explore">
                  Explore Projects
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        /* Bookmarks Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bookmarks.map((bookmark) => (
            <Card 
              key={bookmark.id} 
              className="border-0 shadow-sm hover:shadow-md transition-shadow group overflow-hidden"
            >
              <CardContent className="p-0">
                <div className="p-4">
                  {/* Project Header */}
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 rounded-lg overflow-hidden bg-muted shrink-0">
                      {bookmark.project.avatarUrl ? (
                        <Image
                          src={bookmark.project.avatarUrl}
                          alt={bookmark.project.name}
                          width={48}
                          height={48}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground font-bold text-lg">
                          {bookmark.project.name[0].toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link 
                        href={`https://github.com/${bookmark.project.fullName}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-foreground hover:text-blue-600 transition-colors line-clamp-1"
                      >
                        {bookmark.project.fullName}
                      </Link>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5" />
                          {formatNumber(bookmark.project.stars)}
                        </span>
                        <span className="flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5" />
                          {formatNumber(bookmark.project.forks)}
                        </span>
                        {bookmark.project.language && (
                          <span>{bookmark.project.language}</span>
                        )}
                      </div>
                    </div>
                    <BookmarkButton 
                      projectId={bookmark.project.id}
                      initialBookmarked={true}
                    />
                  </div>

                  {/* Description */}
                  {bookmark.project.description && (
                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {bookmark.project.description}
                    </p>
                  )}

                  {/* Tags */}
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    {bookmark.project.isArchived && (
                      <Badge variant="secondary" className="bg-muted text-muted-foreground text-xs">
                        Archived
                      </Badge>
                    )}
                    {bookmark.project.hasGoodFirstIssues && (
                      <Badge variant="secondary" className="bg-green-500/10 text-green-700 dark:text-green-400 text-xs">
                        {bookmark.project.goodFirstIssueCount} good first issues
                      </Badge>
                    )}
                    {bookmark.project.healthGrade && (
                      <Badge className={`text-xs ${healthColors[bookmark.project.healthGrade] || "bg-muted text-foreground"}`}>
                        Health: {bookmark.project.healthGrade}
                      </Badge>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>Saved {timeAgo(bookmark.createdAt)}</span>
                    </div>
                    <Link
                      href={`https://github.com/${bookmark.project.fullName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 dark:text-blue-400 text-xs font-medium flex items-center gap-1"
                    >
                      View on GitHub
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
