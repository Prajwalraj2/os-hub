"use client";

/**
 * Breadcrumb Override Context
 *
 * Lets a page supply its own breadcrumb items (with real labels) instead of the
 * default path-based ones. The Projects explorer uses this to show the field
 * path — `Open Source Projects › Tech › Web Development` — with accurate
 * category names, while other pages fall back to the URL-derived breadcrumb.
 */

import { createContext, useContext, useState, useCallback } from "react";

export type Crumb = { label: string; href?: string };

type BreadcrumbCtx = {
  items: Crumb[] | null;
  setItems: (items: Crumb[] | null) => void;
};

const Ctx = createContext<BreadcrumbCtx>({ items: null, setItems: () => {} });

export function BreadcrumbProvider({ children }: { children: React.ReactNode }) {
  const [items, setItemsState] = useState<Crumb[] | null>(null);
  const setItems = useCallback((next: Crumb[] | null) => setItemsState(next), []);
  return <Ctx.Provider value={{ items, setItems }}>{children}</Ctx.Provider>;
}

export function useBreadcrumb() {
  return useContext(Ctx);
}
