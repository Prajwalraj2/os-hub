/**
 * Protected Layout
 * 
 * ═══════════════════════════════════════════════════════════════════
 * THIS IS WHERE AUTH IS CHECKED! (The only place)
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
import { auth } from "@/lib/auth";

// Dashboard navigation items
const sidebarLinks = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/bookmarks", label: "Bookmarks", icon: "🔖" },
  { href: "/alerts", label: "Alerts", icon: "🔔" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ═══════════════════════════════════════════════════════════════
  // AUTH CHECK - This is the ONLY place we verify authentication
  // ═══════════════════════════════════════════════════════════════
  // 
  // auth() does the following:
  // 1. Reads session cookie from the request
  // 2. Looks up session in database (via Prisma)
  // 3. Returns session object if valid, null if not
  //
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-gray-200 bg-gray-50 p-4">
        <nav className="flex flex-col gap-1">
          {sidebarLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <span className="text-lg">{link.icon}</span>
              <span className="font-medium">{link.label}</span>
            </Link>
          ))}
        </nav>

        {/* User info at bottom */}
        <div className="mt-auto pt-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-3 py-2">
            {session.user?.image && (
              <img
                src={session.user.image}
                alt={session.user.name || "User"}
                className="h-8 w-8 rounded-full"
              />
            )}
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">
                {session.user?.name}
              </span>
              <span className="text-xs text-gray-500">
                {session.user?.email}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 bg-white">
        {children}
      </main>
    </div>
  );
}

