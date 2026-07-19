"use client";

/**
 * Bookmarked Projects Component
 * 
 * Shows user's recently bookmarked projects with quick access.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bookmark, Star, GitFork, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface BookmarkedProject {
  id: string;
  createdAt: string;
  project: {
    id: string;
    fullName: string;
    name: string;
    avatarUrl: string | null;
    stars: number;
    language: string | null;
    goodFirstIssueCount: number;
  };
}

interface BookmarkedProjectsProps {
  bookmarks: {
    count: number;
    recent: BookmarkedProject[];
  };
}

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}

export function BookmarkedProjects({ bookmarks }: BookmarkedProjectsProps) {
  if (bookmarks.count === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-purple-600" />
            Bookmarked Projects
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Bookmark className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="font-medium">No bookmarks yet</p>
            <p className="text-sm mt-1">Save projects you&apos;re interested in</p>
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link href="/explore">Explore Projects</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-purple-600" />
            Bookmarked Projects
            <Badge variant="secondary" className="ml-2">
              {bookmarks.count}
            </Badge>
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/bookmarks" className="text-purple-600 hover:text-purple-700 dark:text-purple-400">
              View all
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {bookmarks.recent.map((bookmark) => (
          <Link 
            key={bookmark.id} 
            href={`https://github.com/${bookmark.project.fullName}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group">
              {/* Project Avatar */}
              <div className="h-10 w-10 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                {bookmark.project.avatarUrl ? (
                  <Image
                    src={bookmark.project.avatarUrl}
                    alt={bookmark.project.name}
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground font-bold">
                    {bookmark.project.name[0].toUpperCase()}
                  </div>
                )}
              </div>
              
              {/* Project Info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">
                  {bookmark.project.fullName}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {formatNumber(bookmark.project.stars)}
                  </span>
                  {bookmark.project.language && (
                    <span className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                      {bookmark.project.language}
                    </span>
                  )}
                  {bookmark.project.goodFirstIssueCount > 0 && (
                    <Badge variant="secondary" className="text-xs bg-green-500/10 text-green-700 dark:text-green-400">
                      {bookmark.project.goodFirstIssueCount} issues
                    </Badge>
                  )}
                </div>
              </div>
              
              <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

