"use client";

/**
 * Admin Header — slim top bar inside the SidebarInset: sidebar toggle +
 * breadcrumb (left), an "Admin" badge + theme toggle (right). Mirrors the
 * dashboard header.
 */

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { DynamicBreadcrumb } from "@/components/layout/dynamic-breadcrumb";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <DynamicBreadcrumb />
      <div className="ml-auto flex items-center gap-2">
        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400">
          Admin
        </span>
        <ThemeToggle />
      </div>
    </header>
  );
}
