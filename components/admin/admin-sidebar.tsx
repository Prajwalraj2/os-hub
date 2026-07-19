"use client";

/**
 * Admin Sidebar — built on the real shadcn Sidebar primitives (inset variant),
 * mirroring the public site and dashboard shells: brand header, grouped nav,
 * NavUser footer.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderGit2,
  Layers,
  Trophy,
  Users,
  RefreshCw,
  Shuffle,
  FolderTree,
  Globe2,
  Wrench,
  Building2,
  Package,
  CalendarDays,
  ListTree,
  CalendarPlus,
  SlidersHorizontal,
  Landmark,
  UsersRound,
  Newspaper,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavUser } from "@/components/layout/nav-user";

const managementNav = [
  { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { title: "Projects", href: "/admin/projects", icon: FolderGit2 },
  { title: "Fields", href: "/admin/categories", icon: Layers },
  { title: "Programs", href: "/admin/programs", icon: Trophy },
  { title: "Users", href: "/admin/users", icon: Users },
  { title: "Sync", href: "/admin/sync", icon: RefreshCw },
];

const alternativesNav = [
  { title: "Overview", href: "/admin/alternatives", icon: Shuffle },
  { title: "Categories", href: "/admin/alternatives/categories", icon: FolderTree },
  { title: "Domains", href: "/admin/alternatives/domains", icon: Globe2 },
  { title: "Tool Categories", href: "/admin/alternatives/tool-categories", icon: Wrench },
  { title: "Proprietary Tools", href: "/admin/alternatives/proprietary", icon: Building2 },
  { title: "Alternatives", href: "/admin/alternatives/items", icon: Package },
];

const eventsNav = [
  { title: "Overview", href: "/admin/events", icon: CalendarDays },
  { title: "All Events", href: "/admin/events/list", icon: ListTree },
  { title: "Add Event", href: "/admin/events/new", icon: CalendarPlus },
  { title: "Column Settings", href: "/admin/events/settings", icon: SlidersHorizontal },
];

const resourcesNav = [
  { title: "Company Portals", href: "/admin/company-portals", icon: Landmark },
  { title: "Communities", href: "/admin/communities", icon: UsersRound },
  { title: "Blogs & News", href: "/admin/blogs", icon: Newspaper },
];

type User = { name?: string | null; email?: string | null; image?: string | null };

export function AdminSidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const renderGroup = (label: string, items: typeof managementNav) => (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton asChild isActive={isActive(item.href)} tooltip={item.title}>
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );

  return (
    <Sidebar variant="inset">
      <SidebarHeader>
        <Link href="/admin" className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-bold text-white">
            OS
          </span>
          <span className="text-sm font-semibold leading-tight">
            Admin Portal
            <br />
            <span className="text-xs font-normal text-muted-foreground">Everything at OpenSource</span>
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {renderGroup("Management", managementNav)}
        {renderGroup("Alternatives", alternativesNav)}
        {renderGroup("Events", eventsNav)}
        {renderGroup("Resources", resourcesNav)}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
