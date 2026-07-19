"use client";

/**
 * Category Tree Editor
 *
 * Renders the Field/Category tree with inline management: add a super-category
 * or sub-category, rename, reorder among siblings, move to another parent, and
 * delete. After each change it refreshes the server data so the tree (and its
 * subtree project counts) stays accurate.
 *
 * `tree` is the nested tree; `moveOptions` is every category as a flat list of
 * breadcrumb-labelled options (used by the "Move" dropdown, with the node's own
 * subtree filtered out to prevent cycles).
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CategoryNode, CategoryOption } from "@/lib/services/category";
import { Plus, Pencil, Trash2, ChevronUp, ChevronDown, Check, X } from "lucide-react";

const ROOT = "__root__";

interface Props {
  tree: CategoryNode[];
  moveOptions: CategoryOption[];
}

export function CategoryTreeEditor({ tree, moveOptions }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Which node is currently being renamed / having a child added.
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [addingParent, setAddingParent] = useState<string | typeof ROOT | null>(null);
  const [addName, setAddName] = useState("");

  const call = async (url: string, method: string, body?: unknown) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Request failed");
      router.refresh();
      return data;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      return null;
    } finally {
      setBusy(false);
    }
  };

  // ─── actions ───────────────────────────────────────────────────────────────
  const create = async (parentId: string | null, name: string) => {
    if (!name.trim()) return;
    const ok = await call("/api/admin/categories", "POST", { name: name.trim(), parentId });
    if (ok) {
      setAddingParent(null);
      setAddName("");
    }
  };

  const rename = async (id: string, name: string) => {
    if (!name.trim()) return;
    const ok = await call(`/api/admin/categories/${id}`, "PATCH", { name: name.trim() });
    if (ok) setRenamingId(null);
  };

  const move = (id: string, parentId: string | null) =>
    call(`/api/admin/categories/${id}`, "PATCH", { parentId });

  const remove = (node: CategoryNode) => {
    const msg =
      node.projectCount && node.projectCount > 0
        ? `Delete "${node.name}"? ${node.projectCount} project(s) in its subtree will be untagged.`
        : `Delete "${node.name}"?`;
    if (confirm(msg)) call(`/api/admin/categories/${node.id}`, "DELETE");
  };

  // Swap displayOrder with the previous / next sibling.
  const reorder = async (siblings: CategoryNode[], index: number, dir: -1 | 1) => {
    const target = siblings[index + dir];
    const self = siblings[index];
    if (!target) return;
    setBusy(true);
    setError(null);
    try {
      await Promise.all([
        fetch(`/api/admin/categories/${self.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: target.displayOrder }),
        }),
        fetch(`/api/admin/categories/${target.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayOrder: self.displayOrder }),
        }),
      ]);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  // Options for a node's Move dropdown: exclude the node's own subtree.
  const moveOptionsFor = (node: CategoryNode): CategoryOption[] => {
    const subtree = subtreeIds(node);
    return moveOptions.filter((o) => !subtree.has(o.id));
  };

  // ─── recursive render ────────────────────────────────────────────────────
  const renderNodes = (nodes: CategoryNode[], depth: number) =>
    nodes.map((node, i) => (
      <div key={node.id}>
        <div
          className="group flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50"
          style={{ paddingLeft: `${depth * 22 + 8}px` }}
        >
          {node.icon && <span className="text-base">{node.icon}</span>}

          {renamingId === node.id ? (
            <span className="flex items-center gap-1">
              <Input
                autoFocus
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") rename(node.id, renameValue);
                  if (e.key === "Escape") setRenamingId(null);
                }}
                className="h-7 w-52"
              />
              <IconBtn title="Save" onClick={() => rename(node.id, renameValue)}><Check className="h-4 w-4 text-green-600" /></IconBtn>
              <IconBtn title="Cancel" onClick={() => setRenamingId(null)}><X className="h-4 w-4 text-muted-foreground" /></IconBtn>
            </span>
          ) : (
            <span className="font-medium text-foreground">{node.name}</span>
          )}

          <span className="text-xs text-muted-foreground">
            {node.projectCount ?? 0} project{(node.projectCount ?? 0) === 1 ? "" : "s"}
          </span>

          {/* Row actions — appear on hover */}
          <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100">
            <IconBtn title="Move up" disabled={busy || i === 0} onClick={() => reorder(nodes, i, -1)}>
              <ChevronUp className="h-4 w-4" />
            </IconBtn>
            <IconBtn title="Move down" disabled={busy || i === nodes.length - 1} onClick={() => reorder(nodes, i, 1)}>
              <ChevronDown className="h-4 w-4" />
            </IconBtn>

            {/* Move to another parent */}
            <Select
              value={node.parentId ?? ROOT}
              onValueChange={(v) => move(node.id, v === ROOT ? null : v)}
            >
              <SelectTrigger size="sm" className="h-7 w-40 text-xs">
                <SelectValue placeholder="Move to…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ROOT}>Top level (root)</SelectItem>
                {moveOptionsFor(node).map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    <span style={{ paddingLeft: `${o.depth * 10}px` }}>{o.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <IconBtn title="Add sub-category" onClick={() => { setAddingParent(node.id); setAddName(""); }}>
              <Plus className="h-4 w-4" />
            </IconBtn>
            <IconBtn title="Rename" onClick={() => { setRenamingId(node.id); setRenameValue(node.name); }}>
              <Pencil className="h-4 w-4" />
            </IconBtn>
            <IconBtn title="Delete" onClick={() => remove(node)}>
              <Trash2 className="h-4 w-4 text-red-500" />
            </IconBtn>
          </div>
        </div>

        {/* Inline "add sub-category" row */}
        {addingParent === node.id && (
          <AddRow
            depth={depth + 1}
            value={addName}
            onChange={setAddName}
            onSubmit={() => create(node.id, addName)}
            onCancel={() => setAddingParent(null)}
            busy={busy}
          />
        )}

        {node.children.length > 0 && renderNodes(node.children, depth + 1)}
      </div>
    ));

  return (
    <div className="space-y-3">
      {error && (
        <div className="rounded-md border border-red-200 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="rounded-lg border divide-y divide-border">
        <div className="py-1">{renderNodes(tree, 0)}</div>
        {tree.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            No categories yet. Add your first super-category below.
          </p>
        )}
      </div>

      {/* Add super-category */}
      {addingParent === ROOT ? (
        <AddRow
          depth={0}
          value={addName}
          onChange={setAddName}
          onSubmit={() => create(null, addName)}
          onCancel={() => setAddingParent(null)}
          busy={busy}
          placeholder="New super-category name…"
        />
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => { setAddingParent(ROOT); setAddName(""); }}
        >
          <Plus className="mr-1 h-4 w-4" /> Add super-category
        </Button>
      )}
    </div>
  );
}

// ─── small helpers ──────────────────────────────────────────────────────────

function subtreeIds(node: CategoryNode): Set<string> {
  const ids = new Set<string>([node.id]);
  const walk = (n: CategoryNode) => n.children.forEach((c) => { ids.add(c.id); walk(c); });
  walk(node);
  return ids;
}

function IconBtn({
  children,
  title,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  title: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function AddRow({
  depth,
  value,
  onChange,
  onSubmit,
  onCancel,
  busy,
  placeholder = "New sub-category name…",
}: {
  depth: number;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  busy: boolean;
  placeholder?: string;
}) {
  return (
    <div className="flex items-center gap-2 py-1.5" style={{ paddingLeft: `${depth * 22 + 8}px` }}>
      <Input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onSubmit();
          if (e.key === "Escape") onCancel();
        }}
        placeholder={placeholder}
        className="h-8 w-64"
      />
      <Button size="sm" onClick={onSubmit} disabled={busy || !value.trim()}>Add</Button>
      <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
    </div>
  );
}
