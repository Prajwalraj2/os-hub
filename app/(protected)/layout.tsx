/**
 * Protected Layout
 * 
 * ═══════════════════════════════════════════════════════════════════
 * THIS IS WHERE AUTH IS CHECKED! (The only place for protected routes)
 * ═══════════════════════════════════════════════════════════════════
 * 
 * This layout wraps ALL protected routes:
 * - /dashboard
 * - /bookmarks
 * - /alerts
 * - /settings
 * 
 * HOW IT WORKS:
 * 1. This runs on the SERVER (Node.js runtime)
 * 2. We call auth() which reads session from DATABASE via Prisma
 * 3. If no session → redirect to signin
 * 4. If session exists → render the page with sidebar
 * 
 * WHY HERE AND NOT IN MIDDLEWARE?
 * - Middleware runs on Edge Runtime (can't use Prisma)
 * - This layout runs on Node.js (CAN use Prisma)
 * - Auth.js + Prisma stores sessions in database
 * - So we MUST check auth here where we can access DB
 */

import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Bookmark, 
  Bell, 
  Settings,
  Compass,
  GraduationCap,
  ChevronRight,
  LogOut,
  Bug,
  GitPullRequest,
  CalendarClock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotificationBell } from "@/components/shared/notification-bell";

// Dashboard navigation items
const sidebarLinks = [
  { 
    href: "/dashboard", 
    label: "Dashboard", 
    icon: LayoutDashboard,
    description: "Overview & stats"
  },
  { 
    href: "/issues", 
    label: "Find Issues", 
    icon: Bug,
    description: "Good first issues"
  },
  { 
    href: "/contributions", 
    label: "Contributions", 
    icon: GitPullRequest,
    description: "Your activity"
  },
  { 
    href: "/tracking", 
    label: "Tracking", 
    icon: CalendarClock,
    description: "Programs & deadlines"
  },
  { 
    href: "/bookmarks", 
    label: "Bookmarks", 
    icon: Bookmark,
    description: "Saved projects"
  },
  { 
    href: "/alerts", 
    label: "Alerts", 
    icon: Bell,
    description: "Notifications"
  },
  { 
    href: "/settings", 
    label: "Settings", 
    icon: Settings,
    description: "Preferences"
  },
];

// Quick access links
const quickLinks = [
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/programs", label: "Programs", icon: GraduationCap },
];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ═══════════════════════════════════════════════════════════════
  // AUTH CHECK - This is the ONLY place we verify authentication
  // ═══════════════════════════════════════════════════════════════
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-gray-200 bg-gradient-to-b from-gray-50 to-white">
        {/* User Profile Section */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {session.user?.image ? (
              <Image
                src={session.user.image}
                alt={session.user.name || "User"}
                width={40}
                height={40}
                className="h-10 w-10 rounded-full ring-2 ring-white shadow-sm"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                {session.user?.name?.[0]?.toUpperCase() || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {session.user?.name || "User"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {session.user?.email}
              </p>
            </div>
            <NotificationBell />
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Main
          </p>
          {sidebarLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-all group"
            >
              <link.icon className="h-5 w-5 text-gray-500 group-hover:text-gray-700" />
              <div className="flex-1">
                <span className="font-medium text-sm">{link.label}</span>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}

          <div className="pt-4">
            <p className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Quick Access
            </p>
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group"
              >
                <link.icon className="h-5 w-5 text-gray-400 group-hover:text-gray-600" />
                <span className="font-medium text-sm">{link.label}</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-gray-200">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-gray-600 hover:text-red-600 hover:bg-red-50"
            asChild
          >
            <Link href="/api/auth/signout">
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </Link>
          </Button>
        </div>
      </aside>

      {/* Mobile Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden bg-white border-t border-gray-200 z-50">
        <nav className="flex items-center justify-around py-2">
          {sidebarLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex flex-col items-center gap-1 px-3 py-2 text-gray-600 hover:text-gray-900"
            >
              <link.icon className="h-5 w-5" />
              <span className="text-xs font-medium">{link.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <main className="flex-1 bg-gray-50/50 overflow-auto">
        <div className="p-4 md:p-6 pb-20 md:pb-6 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
