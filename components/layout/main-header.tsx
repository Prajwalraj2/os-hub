"use client";

/**
 * Main Header (full-width top bar)
 *
 * Spans the full width above the sidebar. Left: brand + navigation-menu (meta
 * nav — dummy items for now). Right: theme toggle + auth.
 *
 * The brand and theme/auth live HERE (moved out of the sidebar and the
 * breadcrumb bar). Height must match the layout's `--header-height` (4rem).
 */

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { AuthButton } from "@/components/layout/auth-button";

const resources = [
  { title: "Blogs & News", href: "/blogs", desc: "Latest from the open-source world" },
  { title: "Learnings", href: "/blogs", desc: "Guides and learning resources" },
  { title: "Communities", href: "/communities", desc: "Groups, forums and Discords" },
];

const company = [
  { title: "About", href: "#", desc: "What Everything at OpenSource is" },
  { title: "Contact", href: "#", desc: "Get in touch with the team" },
  { title: "Careers", href: "#", desc: "Join us (coming soon)" },
];

export function MainHeader() {
  return (
    <header className="sticky top-0 z-40 flex h-16 w-full shrink-0 items-center gap-4 border-b bg-background px-4 md:px-6">
      {/* Brand */}
      <Link href="/explore" className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-indigo-500 text-sm font-bold text-white">
          OS
        </span>
        <span className="hidden text-sm font-semibold sm:inline">
          Everything at OpenSource
        </span>
      </Link>

      {/* Meta navigation (dummy) */}
      <NavigationMenu className="hidden md:flex">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[320px] gap-1 p-2">
                {resources.map((r) => (
                  <MenuLink key={r.title} title={r.title} href={r.href} desc={r.desc} />
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuTrigger>Company</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-[320px] gap-1 p-2">
                {company.map((c) => (
                  <MenuLink key={c.title} title={c.title} href={c.href} desc={c.desc} />
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>

          <NavigationMenuItem>
            <NavigationMenuLink asChild>
              <Link href="/programs">Programs</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <AuthButton />
      </div>
    </header>
  );
}

function MenuLink({ title, href, desc }: { title: string; href: string; desc: string }) {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          href={href}
          className="block rounded-md p-2 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <div className="text-sm font-medium">{title}</div>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{desc}</p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
}
