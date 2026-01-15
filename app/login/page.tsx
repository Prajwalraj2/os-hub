/**
 * Custom Login Page
 * 
 * A beautiful custom sign-in page instead of the default Auth.js page.
 */

import { redirect } from "next/navigation";
import { auth, signIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LoginPage() {
  // If already logged in, redirect to dashboard
  const session = await auth();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 text-5xl">🚀</div>
          <CardTitle className="text-2xl">Welcome to OS Hub</CardTitle>
          <CardDescription>
            Sign in to save bookmarks, set alerts, and track your contributions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* GitHub Sign In Form */}
          <form
            action={async () => {
              "use server";
              await signIn("github", { redirectTo: "/dashboard" });
            }}
          >
            <Button 
              type="submit" 
              className="w-full flex items-center justify-center gap-3 bg-gray-900 hover:bg-gray-800"
              size="lg"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              Continue with GitHub
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-white px-4 text-gray-500">Why GitHub?</span>
            </div>
          </div>

          {/* Info */}
          <div className="space-y-3 text-sm text-gray-600">
            <div className="flex items-start gap-3">
              <span className="text-lg">🔒</span>
              <p>We only request public profile info. Your code stays private.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📊</span>
              <p>Track your open source contributions across projects.</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🎯</span>
              <p>Get personalized project recommendations based on your skills.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

