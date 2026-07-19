"use client";

/**
 * SetBreadcrumb
 *
 * A tiny client helper that lets *server* pages feed the header breadcrumb.
 * Render it with the crumb items; it registers them via the breadcrumb context
 * and clears them on unmount.
 */

import { useEffect } from "react";
import { useBreadcrumb, type Crumb } from "@/components/layout/breadcrumb-context";

export function SetBreadcrumb({ items }: { items: Crumb[] }) {
  const { setItems } = useBreadcrumb();
  const key = JSON.stringify(items);
  useEffect(() => {
    setItems(items);
    return () => setItems(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, setItems]);
  return null;
}
