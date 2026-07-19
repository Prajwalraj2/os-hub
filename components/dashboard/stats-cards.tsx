"use client";

/**
 * Stats Cards Component
 * 
 * Displays user contribution statistics in a visually appealing grid.
 * Shows PRs created, merged, merge rate, streak, etc.
 */

import { Card, CardContent } from "@/components/ui/card";
import { 
  GitPullRequest, 
  GitMerge, 
  Percent, 
  Flame,
  Code2,
  MessageSquare
} from "lucide-react";

interface StatsCardsProps {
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
  bookmarksCount: number;
}

export function StatsCards({ stats, bookmarksCount }: StatsCardsProps) {
  const cards = [
    {
      label: "PRs Created",
      value: stats.totalPRsCreated,
      icon: GitPullRequest,
      color: "text-blue-600",
      bgColor: "bg-blue-500/10",
      description: "Total pull requests opened",
    },
    {
      label: "PRs Merged",
      value: stats.totalPRsMerged,
      icon: GitMerge,
      color: "text-green-600",
      bgColor: "bg-green-500/10",
      description: "Successfully merged PRs",
    },
    {
      label: "Merge Rate",
      value: `${stats.mergeRate}%`,
      icon: Percent,
      color: "text-purple-600",
      bgColor: "bg-purple-500/10",
      description: "PR acceptance rate",
    },
    {
      label: "Streak",
      value: stats.contributionStreak,
      icon: Flame,
      color: "text-orange-600",
      bgColor: "bg-orange-500/10",
      description: "Consecutive contribution days",
      suffix: stats.contributionStreak > 0 ? "🔥" : "",
    },
    {
      label: "External PRs",
      value: stats.totalExternalPRs,
      icon: Code2,
      color: "text-indigo-600",
      bgColor: "bg-indigo-500/10",
      description: "PRs to other repos (true OS!)",
    },
    {
      label: "Code Reviews",
      value: stats.totalCodeReviews,
      icon: MessageSquare,
      color: "text-pink-600",
      bgColor: "bg-pink-500/10",
      description: "PRs you reviewed",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => (
        <Card 
          key={card.label} 
          className="relative overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow"
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-foreground">
                  {card.value} {card.suffix}
                </p>
              </div>
              <div className={`${card.bgColor} ${card.color} p-2 rounded-lg`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

