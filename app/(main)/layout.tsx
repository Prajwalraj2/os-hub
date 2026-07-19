/**
 * Main (public site) Layout
 *
 * "Everything at OpenSource" shell:
 *   ┌─ MainHeader ─ full-width: brand + meta nav + theme + auth ───────┐
 *   │ AppSidebar (inset)  │  BreadcrumbBar (toggle + breadcrumb)       │
 *   │                     │  page content                             │
 *   └─────────────────────┴───────────────────────────────────────────┘
 *
 * `--header-height` (4rem) offsets the sidebar so it sits below the header.
 * Admin (/admin) and the dashboard (/dashboard, …) keep their own layouts.
 */

import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { MainHeader } from "@/components/layout/main-header";
import { BreadcrumbBar } from "@/components/layout/breadcrumb-bar";
import { BreadcrumbProvider } from "@/components/layout/breadcrumb-context";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <BreadcrumbProvider>
      <div className="flex min-h-svh flex-col [--header-height:4rem]">
        <MainHeader />
        <SidebarProvider>
          <AppSidebar />
          <SidebarInset>
            <BreadcrumbBar />
            <div className="flex-1 px-4 pb-6 md:px-6">{children}</div>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </BreadcrumbProvider>
  );
}
