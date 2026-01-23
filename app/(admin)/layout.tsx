/**
 * Admin Layout - Protected Admin Area
 * 
 * ═══════════════════════════════════════════════════════════════════════════
 * THIS IS WHERE ADMIN AUTH IS CHECKED! 
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * This layout wraps ALL admin routes:
 * - /admin (dashboard)
 * - /admin/projects
 * - /admin/programs
 * - /admin/users
 * - /admin/sync
 * 
 * HOW IT WORKS:
 * 1. This runs on the SERVER (Node.js runtime)
 * 2. We call auth() to get session
 * 3. We fetch user from DB to check role
 * 4. If not logged in → redirect to /login
 * 5. If not admin → redirect to / with error
 * 6. If admin → render the admin UI
 * 
 * SECURITY:
 * - Normal users CANNOT access admin pages
 * - The check happens server-side before any render
 * - No client-side bypasses possible
 */

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export const metadata = {
  title: "Admin | OS Hub",
  description: "OS Hub Admin Portal",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ═══════════════════════════════════════════════════════════════════════════
  // ADMIN AUTH CHECK - Server-side, cannot be bypassed
  // ═══════════════════════════════════════════════════════════════════════════
  
  const session = await auth();

  // Not logged in at all
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/admin");
  }

  // Fetch user with role from database
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      githubUsername: true,
    },
  });

  // User not found (shouldn't happen, but safety check)
  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  // NOT AN ADMIN - Redirect to home
  if (user.role !== "admin") {
    redirect("/?error=unauthorized");
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // USER IS ADMIN - Render the admin layout
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-50 h-14 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="flex h-full items-center justify-between px-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-bold text-sm">
              OS
            </div>
            <span className="font-semibold text-slate-900">
              Admin Portal
            </span>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              Admin
            </span>
          </div>

          {/* User Info */}
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              ← Back to Site
            </a>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2">
              {user.image && (
                <img
                  src={user.image}
                  alt={user.name || "Admin"}
                  className="h-7 w-7 rounded-full ring-2 ring-violet-100"
                />
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-900">
                  {user.name}
                </p>
                <p className="text-xs text-slate-500">
                  @{user.githubUsername || user.email?.split("@")[0]}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Sidebar */}
      <div className="flex">
        {/* Sidebar */}
        <AdminSidebar />

        {/* Page Content */}
        <main className="flex-1 p-6">
          <div className="mx-auto max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}


