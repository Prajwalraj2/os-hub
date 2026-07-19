/**
 * Admin Layout - Protected Admin Area
 *
 * ═══════════════════════════════════════════════════════════════════════════
 * THIS IS WHERE ADMIN AUTH IS CHECKED!
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * This layout wraps ALL admin routes (/admin, /admin/projects, /admin/programs,
 * /admin/users, /admin/sync, /admin/alternatives/*, /admin/events/*, ...).
 *
 * HOW IT WORKS:
 * 1. This runs on the SERVER (Node.js runtime)
 * 2. We call auth() to get session
 * 3. We fetch user from DB to check role
 * 4. If not logged in → redirect to /login
 * 5. If not admin → redirect to / with error
 * 6. If admin → render the admin shell
 *
 * SECURITY:
 * - Normal users CANNOT access admin pages
 * - The check happens server-side before any render
 * - No client-side bypasses possible
 *
 * SHELL:
 * Mirrors the public site and dashboard shells — a shadcn inset sidebar with a
 * NavUser footer, and a header with breadcrumb + theme toggle.
 */

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { BreadcrumbProvider } from "@/components/layout/breadcrumb-context";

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

  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/admin");
  }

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

  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (user.role !== "admin") {
    redirect("/?error=unauthorized");
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // USER IS ADMIN - Render the admin shell
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <BreadcrumbProvider>
      <SidebarProvider>
        <AdminSidebar user={{ name: user.name, email: user.email, image: user.image }} />
        <SidebarInset>
          <AdminHeader />
          <div className="flex-1 p-4 md:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </BreadcrumbProvider>
  );
}
