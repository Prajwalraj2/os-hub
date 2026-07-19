"use client";

/**
 * Alternative Browse (drill row)
 *
 * Faceted navigation for the Alternatives explorer through the 3-level taxonomy:
 * Main Category → Domain → Tool Category. Reads/writes the URL params
 * `mainCategory`, `domain`, `toolCategory` (slugs), and feeds the field path into
 * the header breadcrumb. The explorer's fetch forwards those params to
 * /api/alternatives, so choosing a node refines the list.
 */

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useBreadcrumb } from "@/components/layout/breadcrumb-context";

type ToolCat = { id: string; slug: string; name: string; icon: string | null; alternativeCount: number };
type Domain = ToolCat & { toolCategories: ToolCat[] };
type MainCat = { id: string; slug: string; name: string; icon: string | null; alternativeCount: number; domains: Domain[] };

export function AlternativeBrowse() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setItems } = useBreadcrumb();

  const [tree, setTree] = useState<MainCat[] | null>(null);
  const mc = searchParams.get("mainCategory");
  const dm = searchParams.get("domain");
  const tc = searchParams.get("toolCategory");

  useEffect(() => {
    let alive = true;
    fetch("/api/alternatives/tree")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d.success) setTree(d.data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const mainNode = useMemo(() => tree?.find((c) => c.slug === mc) ?? null, [tree, mc]);
  const domainNode = useMemo(() => mainNode?.domains.find((d) => d.slug === dm) ?? null, [mainNode, dm]);
  const toolNode = useMemo(
    () => domainNode?.toolCategories.find((t) => t.slug === tc) ?? null,
    [domainNode, tc],
  );

  // Which pills to show at the current level.
  const level: "main" | "domain" | "tool" | "leaf" = !mc
    ? "main"
    : !dm
      ? "domain"
      : !tc
        ? "tool"
        : "leaf";
  const pills: ToolCat[] =
    level === "main"
      ? (tree ?? [])
      : level === "domain"
        ? (mainNode?.domains ?? [])
        : level === "tool"
          ? (domainNode?.toolCategories ?? [])
          : [];

  // Navigate: set the category params (clearing deeper ones), keep other filters.
  const go = (nextMc: string | null, nextDm: string | null, nextTc: string | null) => {
    const p = new URLSearchParams(searchParams.toString());
    nextMc ? p.set("mainCategory", nextMc) : p.delete("mainCategory");
    nextDm ? p.set("domain", nextDm) : p.delete("domain");
    nextTc ? p.set("toolCategory", nextTc) : p.delete("toolCategory");
    p.delete("page");
    router.push(`/alternatives?${p.toString()}`);
  };

  const onPill = (slug: string) => {
    if (level === "main") go(slug, null, null);
    else if (level === "domain") go(mc, slug, null);
    else if (level === "tool") go(mc, dm, slug);
  };

  const goUp = () => {
    if (tc) go(mc, dm, null);
    else if (dm) go(mc, null, null);
    else if (mc) go(null, null, null);
  };

  // Feed the header breadcrumb with the real path.
  useEffect(() => {
    if (!tree) return;
    const items: { label: string; href?: string }[] = [
      { label: "Open Source Alternatives", href: "/alternatives" },
    ];
    if (mainNode) items.push({ label: mainNode.name, href: `/alternatives?mainCategory=${mainNode.slug}` });
    if (domainNode)
      items.push({
        label: domainNode.name,
        href: `/alternatives?mainCategory=${mainNode!.slug}&domain=${domainNode.slug}`,
      });
    if (toolNode) items.push({ label: toolNode.name });
    // Last crumb is the current location — drop its href.
    if (items.length > 1) delete items[items.length - 1].href;
    else items[0] = { label: "Open Source Alternatives" };
    setItems(items);
  }, [tree, mainNode, domainNode, toolNode, setItems]);

  useEffect(() => () => setItems(null), [setItems]);

  if (!tree) {
    return <div className="mb-6 h-9 w-full animate-pulse rounded-lg bg-muted" />;
  }

  const current = toolNode ?? domainNode ?? mainNode;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {current ? "Narrow by" : "Browse by category"}
        </span>

        {current && (
          <button
            onClick={goUp}
            className="inline-flex items-center gap-1 rounded-md border bg-background px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            ← Up
          </button>
        )}

        {pills.map((p) => (
          <button
            key={p.id}
            onClick={() => onPill(p.slug)}
            className="inline-flex items-center gap-2 rounded-md border bg-background px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent"
          >
            {p.icon && <span>{p.icon}</span>}
            <span>{p.name}</span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
              {p.alternativeCount}
            </span>
            {level === "main" || level === "domain" ? (
              <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            ) : null}
          </button>
        ))}

        {pills.length === 0 && current && (
          <span className="text-sm text-muted-foreground">
            Showing all alternatives in{" "}
            <span className="font-medium text-foreground">{current.name}</span>
          </span>
        )}
      </div>
    </div>
  );
}
