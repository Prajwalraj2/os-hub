/**
 * Protected Layout
 *
 * ═══════════════════════════════════════════════════════════════════
 * AUTH IS CHECKED HERE (Node runtime → can use Prisma-backed session).
 * ═══════════════════════════════════════════════════════════════════
 * Wraps all logged-in routes (/dashboard, /issues, /contributions,
 * /tracking, /bookmarks, /alerts, /settings) in the dashboard shell:
 * a shadcn inset sidebar (mirrors the public site) + header with
 * breadcrumb, notifications and theme toggle.
 */

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { BreadcrumbProvider } from "@/components/layout/breadcrumb-context";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");

  const user = {
    name: session.user?.name,
    email: session.user?.email,
    image: session.user?.image,
  };

  return (
    <BreadcrumbProvider>
      <SidebarProvider>
        <DashboardSidebar user={user} />
        <SidebarInset>
          <DashboardHeader />
          <div className="flex-1 p-4 md:p-6">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </BreadcrumbProvider>
  );
}
