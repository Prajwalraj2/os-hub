/**
 * Settings Page
 * 
 * User profile and preference settings.
 */

import { auth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default async function SettingsPage() {
  const session = await auth();

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings ⚙️</h1>
        <p className="text-muted-foreground mt-1">
          Manage your profile and preferences.
        </p>
      </div>

      {/* Profile Section */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Your public profile information from GitHub.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            {session?.user?.image && (
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="h-16 w-16 rounded-full"
              />
            )}
            <div>
              <p className="font-semibold">{session?.user?.name}</p>
              <p className="text-sm text-muted-foreground">{session?.user?.email}</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Profile info is synced from your GitHub account.
          </p>
        </CardContent>
      </Card>

      {/* Skills Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Skills</CardTitle>
          <CardDescription>
            Tell us what you know to get better recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="languages">Programming Languages</Label>
            <Input 
              id="languages" 
              placeholder="e.g., TypeScript, Python, Go" 
              disabled
            />
            <p className="text-xs text-muted-foreground">Coming soon</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="frameworks">Frameworks & Tools</Label>
            <Input 
              id="frameworks" 
              placeholder="e.g., React, Node.js, Docker" 
              disabled
            />
            <p className="text-xs text-muted-foreground">Coming soon</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="level">Experience Level</Label>
            <Input 
              id="level" 
              placeholder="Beginner / Intermediate / Advanced" 
              disabled
            />
            <p className="text-xs text-muted-foreground">Coming soon</p>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            How you want to be notified about updates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Notification preferences coming soon.
          </p>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible actions for your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" disabled>
            Delete Account
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Account deletion coming soon.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

