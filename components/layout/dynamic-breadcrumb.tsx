"use client";

/**
 * Dynamic Breadcrumb
 *
 * Builds the breadcrumb from the current path, with the SECTION as the root
 * (no "Home"): e.g. `Open Source Projects › Tech › Web Development`.
 * Top-level sections use friendly labels; deeper segments are prettified
 * (slug → Title Case). The last crumb is the current page.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Fragment } from "react";
import { useBreadcrumb } from "@/components/layout/breadcrumb-context";

// Friendly labels for the top-level sections (match the sidebar).
const SECTION_LABELS: Record<string, string> = {
  explore: "Open Source Projects",
  programs: "Open Source Programs",
  alternatives: "Open Source Alternatives",
  events: "Open Source Events",
  communities: "Communities & Groups",
  blogs: "Open Source Learnings",
  "company-portals": "Company OS Portals",
  // Admin
  admin: "Admin",
  // Dashboard sections
  dashboard: "Dashboard",
  issues: "Find Issues",
  contributions: "Contributions",
  tracking: "Tracking",
  bookmarks: "Bookmarks",
  alerts: "Alerts",
  settings: "Settings",
};

function prettify(segment: string): string {
  return segment
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DynamicBreadcrumb() {
  const pathname = usePathname();
  const { items } = useBreadcrumb();

  // A page (e.g. the Projects explorer) can supply exact breadcrumb items —
  // real category names for the field path. Otherwise derive from the URL.
  const crumbs = items
    ? items.map((c, i) => ({ href: c.href, label: c.label, isLast: i === items.length - 1 }))
    : pathname
        .split("/")
        .filter(Boolean)
        .map((seg, i, arr) => {
          const href = "/" + arr.slice(0, i + 1).join("/");
          const label = i === 0 ? (SECTION_LABELS[seg] ?? prettify(seg)) : prettify(decodeURIComponent(seg));
          return { href, label, isLast: i === arr.length - 1 };
        });

  // No "Home" — the section itself is the root crumb.
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.length === 0 ? (
          <BreadcrumbItem>
            <BreadcrumbPage>Open Source Projects</BreadcrumbPage>
          </BreadcrumbItem>
        ) : (
          crumbs.map((c, i) => (
            <Fragment key={`${c.label}-${i}`}>
              {i > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {c.isLast || !c.href ? (
                  <BreadcrumbPage>{c.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={c.href}>{c.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
