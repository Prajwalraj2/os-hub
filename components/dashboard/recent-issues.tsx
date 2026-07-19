"use client";

/**
 * Recent Issues Component
 * 
 * Shows recent good first issues across all projects.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bug, MessageCircle, Clock, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface Issue {
  id: string;
  title: string;
  url: string;
  labels: string[];
  comments: number;
  githubCreatedAt: string;
  project: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    language: string | null;
  };
}

interface RecentIssuesProps {
  issues: Issue[];
}

function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const labelColors: Record<string, string> = {
  "good first issue": "bg-green-500/10 text-green-700 dark:text-green-400",
  "help wanted": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "bug": "bg-red-500/10 text-red-700 dark:text-red-400",
  "documentation": "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  "enhancement": "bg-yellow-500/10 text-yellow-700",
  "beginner": "bg-teal-500/10 text-teal-700 dark:text-teal-400",
};

function getLabelColor(label: string): string {
  const lowerLabel = label.toLowerCase();
  for (const [key, value] of Object.entries(labelColors)) {
    if (lowerLabel.includes(key)) return value;
  }
  return "bg-muted text-foreground";
}

export function RecentIssues({ issues }: RecentIssuesProps) {
  if (issues.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bug className="h-5 w-5 text-green-600" />
            Good First Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Bug className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="font-medium">No issues available</p>
            <p className="text-sm mt-1">Check back later for new issues</p>
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link href="/explore?hasGoodFirstIssues=true">Find Issues</Link>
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
            <Bug className="h-5 w-5 text-green-600" />
            Good First Issues
          </CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/explore?hasGoodFirstIssues=true" className="text-green-600 hover:text-green-700 dark:text-green-400">
              View all
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {issues.slice(0, 5).map((issue) => (
          <Link 
            key={issue.id} 
            href={issue.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors group">
              <div className="flex items-start gap-3">
                {/* Project Avatar */}
                <div className="h-8 w-8 rounded-lg overflow-hidden bg-gray-200 shrink-0 mt-0.5">
                  {issue.project.avatarUrl ? (
                    <Image
                      src={issue.project.avatarUrl}
                      alt={issue.project.fullName}
                      width={32}
                      height={32}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground font-bold text-xs">
                      {issue.project.fullName.split("/")[0][0].toUpperCase()}
                    </div>
                  )}
                </div>
                
                {/* Issue Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground text-sm line-clamp-1">
                    {issue.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <span className="truncate">{issue.project.fullName}</span>
                    {issue.project.language && (
                      <>
                        <span>•</span>
                        <span>{issue.project.language}</span>
                      </>
                    )}
                  </div>
                  
                  {/* Labels & Meta */}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    {issue.labels.slice(0, 2).map((label) => (
                      <Badge 
                        key={label} 
                        className={`text-xs ${getLabelColor(label)}`}
                      >
                        {label}
                      </Badge>
                    ))}
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageCircle className="h-3 w-3" />
                      {issue.comments}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {timeAgo(issue.githubCreatedAt)}
                    </span>
                  </div>
                </div>
                
                <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}

