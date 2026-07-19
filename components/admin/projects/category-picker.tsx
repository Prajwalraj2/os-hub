"use client";

/**
 * Category Picker
 *
 * Inline selector to tag a project into the Field/Category tree. Auto-saves the
 * chosen category (or "Uncategorized") to the project via PATCH, so admins can
 * rip through the list quickly. Used both in the projects table (a compact
 * column) and on the project detail page.
 *
 * `categories` is a FLAT, pre-ordered list where each option's `label` is the
 * full breadcrumb path (e.g. "Tech › Web Development › API Tools"), built on the
 * server from the tree so the dropdown reads unambiguously.
 */

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { CategoryOption } from "@/lib/services/category";

const NONE = "__none__";

interface CategoryPickerProps {
  projectId: string;
  currentCategoryId: string | null;
  categories: CategoryOption[];
  className?: string;
}

export function CategoryPicker({
  projectId,
  currentCategoryId,
  categories,
  className,
}: CategoryPickerProps) {
  const [value, setValue] = useState<string>(currentCategoryId ?? NONE);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const handleChange = async (next: string) => {
    const previous = value;
    setValue(next);
    setStatus("saving");

    try {
      const res = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId: next === NONE ? null : next }),
      });
      if (!res.ok) throw new Error("Save failed");

      // No router.refresh() — the Select already reflects the new value locally,
      // so bulk tagging stays instant instead of re-rendering the whole list.
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setValue(previous); // roll back on failure
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Select value={value} onValueChange={handleChange}>
        <SelectTrigger className="w-56" size="sm">
          <SelectValue placeholder="Uncategorized" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>
            <span className="text-muted-foreground">Uncategorized</span>
          </SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              <span style={{ paddingLeft: `${c.depth * 12}px` }}>{c.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {status === "saving" && <span className="text-xs text-muted-foreground">Saving…</span>}
      {status === "saved" && <span className="text-xs text-green-600">Saved</span>}
      {status === "error" && <span className="text-xs text-red-600">Failed</span>}
    </div>
  );
}
