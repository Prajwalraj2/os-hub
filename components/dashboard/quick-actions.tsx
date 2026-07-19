"use client";

/**
 * Quick Actions Component
 * 
 * Provides quick access to common actions from the dashboard.
 */

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Search, 
  Bookmark, 
  RefreshCw, 
  Compass,
  GraduationCap,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface QuickActionsProps {
  onSyncProfile?: () => Promise<void>;
}

export function QuickActions({ onSyncProfile }: QuickActionsProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const router = useRouter();

  const handleSync = async () => {
    if (isSyncing) return;
    
    setIsSyncing(true);
    try {
      const response = await fetch("/api/user/sync", { method: "POST" });
      if (response.ok) {
        // Refresh the page to show updated data
        router.refresh();
      }
    } catch (error) {
      console.error("Sync failed:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const actions = [
    {
      label: "Find Issues",
      description: "Discover good first issues",
      icon: Search,
      href: "/explore?hasGoodFirstIssues=true",
      color: "text-blue-600",
      bgColor: "hover:bg-blue-500/10",
    },
    {
      label: "Explore Projects",
      description: "Browse open source projects",
      icon: Compass,
      href: "/explore",
      color: "text-green-600",
      bgColor: "hover:bg-green-500/10",
    },
    {
      label: "My Bookmarks",
      description: "View saved projects",
      icon: Bookmark,
      href: "/bookmarks",
      color: "text-purple-600",
      bgColor: "hover:bg-purple-500/10",
    },
    {
      label: "Programs",
      description: "GSoC, Outreachy & more",
      icon: GraduationCap,
      href: "/programs",
      color: "text-orange-600",
      bgColor: "hover:bg-orange-500/10",
    },
  ];

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-yellow-500" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {actions.map((action) => (
          <Link key={action.label} href={action.href}>
            <div className={`flex items-center gap-3 p-3 rounded-lg ${action.bgColor} transition-colors group cursor-pointer`}>
              <div className={`${action.color}`}>
                <action.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground text-sm">{action.label}</p>
                <p className="text-xs text-muted-foreground">{action.description}</p>
              </div>
            </div>
          </Link>
        ))}
        
        {/* Sync Button */}
        <Button 
          variant="outline" 
          className="w-full mt-3 justify-start gap-3"
          onClick={handleSync}
          disabled={isSyncing}
        >
          <RefreshCw className={`h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
          <span>{isSyncing ? "Syncing..." : "Sync GitHub Profile"}</span>
        </Button>
      </CardContent>
    </Card>
  );
}

