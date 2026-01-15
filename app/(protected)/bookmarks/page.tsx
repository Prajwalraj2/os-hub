/**
 * Bookmarks Page
 * 
 * Shows user's saved projects and issues.
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function BookmarksPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Bookmarks 🔖</h1>
        <p className="text-gray-600 mt-1">
          Projects and issues you&apos;ve saved for later.
        </p>
      </div>

      {/* Empty State */}
      <Card>
        <CardHeader>
          <CardTitle>No bookmarks yet</CardTitle>
          <CardDescription>
            Save projects you&apos;re interested in to track them here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-6xl mb-4">📌</div>
            <p className="text-gray-500 text-center mb-4">
              When you find a project you like, click the bookmark button to save it here.
            </p>
            <Button asChild>
              <Link href="/explore">Explore Projects</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

