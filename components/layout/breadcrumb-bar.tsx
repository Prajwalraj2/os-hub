"use client";

/**
 * Breadcrumb Bar
 *
 * A distinct, sticky panel that stays pinned just below the header while the
 * content scrolls underneath. Holds the sidebar toggle + breadcrumb only
 * (theme toggle and auth live in the MainHeader).
 */

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { DynamicBreadcrumb } from "@/components/layout/dynamic-breadcrumb";

export function BreadcrumbBar() {
  return (
    <div className="sticky top-16 z-30 bg-background px-4 pb-4 pt-4 md:px-6">
      <div className="flex h-11 items-center gap-2 rounded-lg border bg-card px-3 shadow-sm">
        <SidebarTrigger className="-ml-0.5" />
        <Separator orientation="vertical" className="h-4" />
        <DynamicBreadcrumb />
      </div>
    </div>
  );
}
