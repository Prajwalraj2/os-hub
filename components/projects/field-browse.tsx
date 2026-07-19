"use client";

/**
 * Field Browse (drill row)
 *
 * The faceted field navigation for the Projects explorer. Reads the current
 * field from the URL (`?categoryId=`), shows the current node's children as
 * pills to drill into, offers a "This group only" toggle, and feeds the field
 * path (with real category names) into the header breadcrumb.
 *
 * Selecting the category refines the project list because the explorer's fetch
 * already forwards `categoryId` (+ `groupOnly`) to /api/projects.
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useBreadcrumb } from "@/components/layout/breadcrumb-context";

type CatNode = {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  parentId: string | null;
  ancestorIds: string[];
  children: CatNode[];
  projectCount?: number;
};

function flatten(tree: CatNode[]): Map<string, CatNode> {
  const map = new Map<string, CatNode>();
  const walk = (n: CatNode) => {
    map.set(n.id, n);
    n.children.forEach(walk);
  };
  tree.forEach(walk);
  return map;
}

export function FieldBrowse() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setItems } = useBreadcrumb();

  const [tree, setTree] = useState<CatNode[] | null>(null);
  const categoryId = searchParams.get("categoryId");
  const groupOnly = searchParams.get("groupOnly") === "true";

  // Fetch the category tree once (with subtree counts for the pills).
  useEffect(() => {
    let alive = true;
    fetch("/api/categories?counts=true")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d.success) setTree(d.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const map = useMemo(() => (tree ? flatten(tree) : null), [tree]);
  const current = categoryId && map ? map.get(categoryId) ?? null : null;
  const children = current ? current.children : tree ?? [];

  // Path from root → current, using the materialized ancestorIds.
  const pathNodes = useMemo(() => {
    if (!current || !map) return [] as CatNode[];
    return [...current.ancestorIds].reverse().map((id) => map.get(id)).filter(Boolean) as CatNode[];
  }, [current, map]);

  // Feed the header breadcrumb with the real field path.
  useEffect(() => {
    if (!map) return;
    if (!current) {
      setItems([{ label: "Open Source Projects" }]);
    } else {
      setItems([
        { label: "Open Source Projects", href: "/explore" },
        ...pathNodes.map((n, i) =>
          i === pathNodes.length - 1
            ? { label: n.name }
            : { label: n.name, href: `/explore?categoryId=${n.id}` },
        ),
      ]);
    }
  }, [current, pathNodes, map, setItems]);

  // Reset the breadcrumb override when leaving the explorer.
  useEffect(() => () => setItems(null), [setItems]);

  const navigate = (id: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) params.set("categoryId", id);
    else params.delete("categoryId");
    params.delete("page");
    router.push(`/explore?${params.toString()}`);
  };

  const toggleGroupOnly = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (groupOnly) params.delete("groupOnly");
    else params.set("groupOnly", "true");
    params.delete("page");
    router.push(`/explore?${params.toString()}`);
  };

  if (!tree) {
    return <div className="mb-6 h-9 w-full animate-pulse rounded-lg bg-muted" />;
  }

  return (
    <div className="mb-6 space-y-3">
      {/* Drill row */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {current ? "Narrow by" : "Browse by field"}
        </span>

        {current && (
          <button
            onClick={() => navigate(current.parentId)}
            className="inline-flex items-center gap-1 rounded-md border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            ← Up
          </button>
        )}

        {children.map((c) => (
          <button
            key={c.id}
            onClick={() => navigate(c.id)}
            className="inline-flex items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
          >
            {c.icon && <span>{c.icon}</span>}
            <span>{c.name}</span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
              {c.projectCount ?? 0}
            </span>
            {c.children.length > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-50" />}
          </button>
        ))}

        {children.length === 0 && current && (
          <span className="text-sm text-muted-foreground">
            Showing all projects in <span className="font-medium text-foreground">{current.name}</span>
          </span>
        )}
      </div>

      {/* This group only */}
      {current && (
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={groupOnly}
            onChange={toggleGroupOnly}
            className="h-4 w-4 accent-primary"
          />
          Only projects tagged directly in {current.name} (hide sub-groups)
        </label>
      )}
    </div>
  );
}
