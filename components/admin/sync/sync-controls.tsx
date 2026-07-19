"use client";

/**
 * Sync Controls Component
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SyncControls() {
  const router = useRouter();
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    details?: string;
  } | null>(null);

  // Project sync options
  const [projectTier, setProjectTier] = useState("all");
  const [projectLimit, setProjectLimit] = useState("10");

  // User sync options
  const [userLimit, setUserLimit] = useState("10");

  const handleProjectSync = async () => {
    setSyncing(true);
    setResult(null);

    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "projects",
          tier: projectTier,
          limit: parseInt(projectLimit),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setResult({
          success: true,
          message: data.message,
          details: `Synced: ${data.summary?.synced || 0}, Errors: ${data.summary?.errors || 0}`,
        });
        router.refresh();
      } else {
        setResult({
          success: false,
          message: data.error || "Sync failed",
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: "Network error",
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleUserSync = async () => {
    setSyncing(true);
    setResult(null);

    try {
      const res = await fetch("/api/admin/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "users",
          limit: parseInt(userLimit),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setResult({
          success: true,
          message: data.message,
          details: `Synced: ${data.summary?.synced || 0}, Errors: ${data.summary?.errors || 0}`,
        });
        router.refresh();
      } else {
        setResult({
          success: false,
          message: data.error || "Sync failed",
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: "Network error",
      });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Sync</CardTitle>
        <CardDescription>
          Trigger synchronization manually to fetch latest data from GitHub
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Project Sync */}
          <div className="space-y-4 p-4 rounded-lg border bg-muted/50">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
              </svg>
              <h3 className="font-medium text-foreground">Sync Projects</h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="projectTier" className="text-xs">Tier</Label>
                <Select value={projectTier} onValueChange={setProjectTier}>
                  <SelectTrigger id="projectTier">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tiers</SelectItem>
                    <SelectItem value="hot">Hot Only</SelectItem>
                    <SelectItem value="warm">Warm Only</SelectItem>
                    <SelectItem value="cold">Cold Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="projectLimit" className="text-xs">Limit</Label>
                <Input
                  id="projectLimit"
                  type="number"
                  min="1"
                  max="100"
                  value={projectLimit}
                  onChange={(e) => setProjectLimit(e.target.value)}
                />
              </div>
            </div>

            <Button
              onClick={handleProjectSync}
              disabled={syncing}
              className="w-full bg-violet-600 hover:bg-violet-700"
            >
              {syncing ? (
                <>
                  <svg className="mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Syncing Projects...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                  Sync Projects
                </>
              )}
            </Button>
          </div>

          {/* User Sync */}
          <div className="space-y-4 p-4 rounded-lg border bg-muted/50">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
              <h3 className="font-medium text-foreground">Sync Users</h3>
            </div>

            <div className="space-y-1">
              <Label htmlFor="userLimit" className="text-xs">Limit</Label>
              <Input
                id="userLimit"
                type="number"
                min="1"
                max="100"
                value={userLimit}
                onChange={(e) => setUserLimit(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Syncs users who haven&apos;t been updated recently</p>
            </div>

            <Button
              onClick={handleUserSync}
              disabled={syncing}
              className="w-full bg-emerald-600 hover:bg-emerald-700"
            >
              {syncing ? (
                <>
                  <svg className="mr-2 h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Syncing Users...
                </>
              ) : (
                <>
                  <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                  Sync Users
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Result Message */}
        {result && (
          <div
            className={`mt-4 rounded-lg border p-4 ${
              result.success
                ? "border-green-200 bg-green-500/10"
                : "border-red-200 bg-red-500/10"
            }`}
          >
            <p
              className={`font-medium ${
                result.success ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
              }`}
            >
              {result.message}
            </p>
            {result.details && (
              <p className={`text-sm mt-1 ${result.success ? "text-green-600" : "text-red-600"}`}>
                {result.details}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}


