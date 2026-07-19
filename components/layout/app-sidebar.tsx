"use client";

/**
 * App Sidebar — "Everything at OpenSource"
 *
 * The main content navigation for the public site. Lists every section of the
 * hub; the header/meta nav (Blogs, Company, Social, auth) lives in the top bar.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderGit2,
  Trophy,
  Replace,
  CalendarDays,
  Users,
  GraduationCap,
  Building2,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

const items = [
  { title: "Open Source Projects", href: "/explore", icon: FolderGit2 },
  { title: "Open Source Programs", href: "/programs", icon: Trophy },
  { title: "Open Source Alternatives", href: "/alternatives", icon: Replace },
  { title: "Open Source Events", href: "/events", icon: CalendarDays },
  { title: "Communities & Groups", href: "/communities", icon: Users },
  { title: "Open Source Learnings", href: "/blogs", icon: GraduationCap },
  { title: "Company OS Portals", href: "/company-portals", icon: Building2 },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar variant="inset">
      <SidebarContent className="pt-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
