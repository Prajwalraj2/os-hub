"use client";

/**
 * Recommended Projects Component
 * 
 * Shows projects recommended based on user's top languages and activity.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, Star, GitFork, ExternalLink, Bookmark } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

interface RecommendedProject {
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
}

interface RecommendedProjectsProps {
  projects: RecommendedProject[];
  topLanguages: string[];
}

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
  return num.toString();
}

const healthColors: Record<string, string> = {
  "A+": "bg-green-500/10 text-green-700 dark:text-green-400",
  "A": "bg-green-500/10 text-green-700 dark:text-green-400",
  "B": "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  "C": "bg-yellow-500/10 text-yellow-700",
  "D": "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  "F": "bg-red-500/10 text-red-700 dark:text-red-400",
};

export function RecommendedProjects({ projects, topLanguages }: RecommendedProjectsProps) {
  const [bookmarking, setBookmarking] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());

  const handleBookmark = async (e: React.MouseEvent, projectId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (bookmarking) return;
    
    setBookmarking(projectId);
    try {
      const response = await fetch("/api/user/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });
      
      if (response.ok) {
        setBookmarked((prev) => new Set([...prev, projectId]));
      }
    } catch (error) {
      console.error("Bookmark failed:", error);
    } finally {
      setBookmarking(null);
    }
  };

  if (projects.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            Recommended For You
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
            <p className="font-medium">No recommendations yet</p>
            <p className="text-sm mt-1">We&apos;ll show projects matching your skills</p>
            <Button variant="outline" size="sm" className="mt-4" asChild>
              <Link href="/explore">Explore All Projects</Link>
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
          <div>
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Recommended For You
            </CardTitle>
            {topLanguages.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">
                Based on: {topLanguages.slice(0, 3).join(", ")}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/explore" className="text-blue-600 hover:text-blue-700 dark:text-blue-400">
              View all
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {projects.map((project) => (
            <Link 
              key={project.id} 
              href={`https://github.com/${project.fullName}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <div className="p-4 rounded-lg border hover:border-blue-300 hover:shadow-md transition-all group h-full">
                <div className="flex items-start gap-3">
                  {/* Project Avatar */}
                  <div className="h-10 w-10 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                    {project.avatarUrl ? (
                      <Image
                        src={project.avatarUrl}
                        alt={project.name}
                        width={40}
                        height={40}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground font-bold">
                        {project.name[0].toUpperCase()}
                      </div>
                    )}
                  </div>
                  
                  {/* Project Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate text-sm">
                      {project.fullName}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {formatNumber(project.stars)}
                      </span>
                      {project.language && (
                        <span>{project.language}</span>
                      )}
                    </div>
                  </div>
                  
                  {/* Bookmark button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`h-8 w-8 p-0 shrink-0 ${bookmarked.has(project.id) ? "text-purple-600" : "text-muted-foreground opacity-0 group-hover:opacity-100"}`}
                    onClick={(e) => handleBookmark(e, project.id)}
                    disabled={bookmarking === project.id || bookmarked.has(project.id)}
                  >
                    <Bookmark className={`h-4 w-4 ${bookmarked.has(project.id) ? "fill-current" : ""}`} />
                  </Button>
                </div>
                
                {/* Description */}
                {project.description && (
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {project.description}
                  </p>
                )}
                
                {/* Footer */}
                <div className="flex items-center gap-2 mt-3">
                  {project.goodFirstIssueCount > 0 && (
                    <Badge variant="secondary" className="text-xs bg-green-500/10 text-green-700 dark:text-green-400">
                      {project.goodFirstIssueCount} good first issues
                    </Badge>
                  )}
                  {project.healthGrade && (
                    <Badge className={`text-xs ${healthColors[project.healthGrade] || "bg-muted text-foreground"}`}>
                      {project.healthGrade}
                    </Badge>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

