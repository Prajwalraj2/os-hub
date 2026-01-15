/**
 * Dashboard Page
 * 
 * Shows user's contribution stats, recommendations, and alerts.
 */

import { auth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DashboardPage() {
  const session = await auth();

  
  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {session?.user?.name?.split(" ")[0]}! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Here&apos;s what&apos;s happening with your open source journey.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Contributions This Month</CardDescription>
            <CardTitle className="text-4xl">0</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">Start contributing to see stats!</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Bookmarked Projects</CardDescription>
            <CardTitle className="text-4xl">0</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">Save projects you&apos;re interested in</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Alerts</CardDescription>
            <CardTitle className="text-4xl">0</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-500">Set up alerts for new issues</p>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Projects */}
      <Card>
        <CardHeader>
          <CardTitle>🎯 Recommended For You</CardTitle>
          <CardDescription>
            Projects matching your skills (coming soon)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 border-2 border-dashed border-gray-200 rounded-lg">
            <p className="text-gray-500">
              Set your skills in Settings to get personalized recommendations
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>📈 Your Activity</CardTitle>
          <CardDescription>
            Your contribution streak and history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 border-2 border-dashed border-gray-200 rounded-lg">
            <p className="text-gray-500">
              Your activity will appear here once you start contributing
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

